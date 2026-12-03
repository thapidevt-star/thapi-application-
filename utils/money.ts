import type { Currency, Money } from '@/types/domain';

const MINOR_UNITS_PER_MAJOR = 100;

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  NGN: '₦',
  USD: '$',
};

export function money(amount: number, currency: Currency): Money {
  return { amount, currency };
}

export const zero = (currency: Currency): Money => money(0, currency);

function groupThousands(digits: string): string {
  let out = '';
  for (let i = 0; i < digits.length; i += 1) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += ',';
    out += digits[i];
  }
  return out;
}

interface FormatOptions {
  symbol?: boolean;
  compactZeroMinor?: boolean;
  signDisplay?: 'auto' | 'always' | 'never';
}

export function formatMinor(
  amount: number,
  currency: Currency,
  options: FormatOptions = {}
): string {
  const { symbol = true, compactZeroMinor = false, signDisplay = 'auto' } = options;

  const negative = amount < 0;
  const abs = Math.abs(Math.trunc(amount));
  const major = Math.floor(abs / MINOR_UNITS_PER_MAJOR);
  const minor = abs % MINOR_UNITS_PER_MAJOR;

  const majorText = groupThousands(String(major));
  const minorText = String(minor).padStart(2, '0');

  const body =
    compactZeroMinor && minor === 0 ? majorText : `${majorText}.${minorText}`;

  let sign = '';
  if (signDisplay === 'always') sign = negative ? '-' : '+';
  else if (signDisplay === 'auto' && negative) sign = '-';

  return `${sign}${symbol ? CURRENCY_SYMBOL[currency] : ''}${body}`;
}

export function formatMoney(value: Money, options: FormatOptions = {}): string {
  return formatMinor(value.amount, value.currency, options);
}

export function formatSigned(
  amount: number,
  currency: Currency,
  direction: 'credit' | 'debit' | 'neutral'
): string {
  const prefix = direction === 'credit' ? '+' : direction === 'debit' ? '-' : '';
  return `${prefix}${formatMinor(Math.abs(amount), currency)}`;
}

export function parseMajorToMinor(input: string): number | null {
  const cleaned = input.replace(/[,\s₦$]/g, '');
  if (cleaned.length === 0) return null;
  if (!/^\d*(\.\d{0,2})?$/.test(cleaned)) return null;

  const [majorPart = '', minorPart = ''] = cleaned.split('.');
  if (majorPart.length === 0 && minorPart.length === 0) return null;

  let total = 0;
  for (const ch of majorPart) {
    total = total * 10 + (ch.charCodeAt(0) - 48);
  }
  total *= MINOR_UNITS_PER_MAJOR;

  const paddedMinor = minorPart.padEnd(2, '0').slice(0, 2);
  total += (paddedMinor.charCodeAt(0) - 48) * 10 + (paddedMinor.charCodeAt(1) - 48);

  return total;
}

export function majorToMinor(major: number): number {
  return Math.trunc(major) * MINOR_UNITS_PER_MAJOR;
}

export function minorToMajorInput(amount: number): string {
  const abs = Math.abs(Math.trunc(amount));
  const major = Math.floor(abs / MINOR_UNITS_PER_MAJOR);
  const minor = abs % MINOR_UNITS_PER_MAJOR;
  return minor === 0 ? String(major) : `${major}.${String(minor).padStart(2, '0')}`;
}

export function sumMinor(amounts: readonly number[]): number {
  return amounts.reduce((acc, n) => acc + Math.trunc(n), 0);
}

export function formatDisplayRate(rate: number): string {
  return rate.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
