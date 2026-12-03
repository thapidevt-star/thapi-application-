import type { BillVariation } from '@/types/domain';

export const HOT = 'Hot';

export const BROADBAND = 'Broadband';

export const OTHER = 'Others';

export interface Plan {
  variation: BillVariation;
  size: string | null;
  megabytes: number | null;
  days: number | null;
  duration: string;
  category: string;
}

export function describe(variation: BillVariation): Plan {
  const haystack = `${variation.name} ${variation.validity ?? ''} ${variation.description ?? ''}`;
  const duration = parseDuration(variation.validity) ?? parseDuration(variation.name);

  return {
    variation,
    size: sizeOf(variation.name) ?? sizeOf(variation.description ?? ''),
    megabytes: megabytesOf(variation.name) ?? megabytesOf(variation.description ?? ''),
    days: duration?.days ?? null,
    duration: duration?.label ?? variation.validity?.trim() ?? '—',
    category: isBroadband(haystack) ? BROADBAND : duration ? categoryFor(duration.days) : OTHER,
  };
}

const CATEGORY_NAMES: Record<number, string> = {
  1: 'Daily',
  7: 'Weekly',
  14: '2 Weeks',
  30: 'Monthly',
  60: '2 Months',
  90: '3 Months',
  180: '6 Months',
  365: 'Yearly',
};

function categoryFor(days: number): string {
  if (days <= 1) return CATEGORY_NAMES[1];
  const whole = Math.round(days);
  return CATEGORY_NAMES[whole] ?? `${whole} Days`;
}

interface Duration {
  days: number;
  label: string;
}

const UNITS: { pattern: RegExp; days: number }[] = [
  { pattern: /(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/i, days: 365 },
  { pattern: /(\d+(?:\.\d+)?)\s*(?:months?|mons?|mths?)\b/i, days: 30 },
  { pattern: /(\d+(?:\.\d+)?)\s*(?:weeks?|wks?)\b/i, days: 7 },
  { pattern: /(\d+(?:\.\d+)?)\s*(?:days?|dys?)\b/i, days: 1 },
  { pattern: /(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/i, days: 1 / 24 },
];

const WORDS: { pattern: RegExp; days: number; label: string }[] = [
  { pattern: /\bdaily\b/i, days: 1, label: '1 day' },
  { pattern: /\bweekly\b/i, days: 7, label: '7 days' },
  { pattern: /\bfortnight(?:ly)?\b/i, days: 14, label: '14 days' },
  { pattern: /\bmonthly\b/i, days: 30, label: '30 days' },
  { pattern: /\b(?:yearly|annual(?:ly)?)\b/i, days: 365, label: '365 days' },
];

function parseDuration(text: string | null | undefined): Duration | null {
  if (!text) return null;

  for (const { pattern, days } of UNITS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const count = Number(match[1]);
    if (!Number.isFinite(count) || count <= 0) continue;
    if (days < 1) {
      const hours = Math.round(count);
      return { days: count / 24, label: `${hours} ${hours === 1 ? 'hr' : 'hrs'}` };
    }
    const total = Math.round(count * days);
    return { days: total, label: `${total} ${total === 1 ? 'day' : 'days'}` };
  }

  for (const { pattern, days, label } of WORDS) {
    if (pattern.test(text)) return { days, label };
  }

  return null;
}

function isBroadband(text: string): boolean {
  return /\b(?:broadband|router|mifi|mi-fi|hynet|home\s*(?:internet|broadband|plan)|lte\s*router)\b/i.test(
    text
  );
}

function sizeOf(name: string): string | null {
  const match = /(\d+(?:\.\d+)?)\s*(tb|gb|mb)\b/i.exec(name);
  return match ? `${match[1]}${match[2].toUpperCase()}` : null;
}

function megabytesOf(name: string): number | null {
  const match = /(\d+(?:\.\d+)?)\s*(tb|gb|mb)\b/i.exec(name);
  if (!match) return null;
  const count = Number(match[1]);
  if (!Number.isFinite(count)) return null;
  const unit = match[2].toLowerCase();
  return count * (unit === 'tb' ? 1024 * 1024 : unit === 'gb' ? 1024 : 1);
}
