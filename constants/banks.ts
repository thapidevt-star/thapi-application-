import { BANK_LOGOS } from './bankLogos';

const NOISE =
  /\b(bank|banks|plc|limited|ltd|nigeria|nigerian|microfinance|mfb|the|of|for|and|company|co)\b/g;

function normalise(value: string): string {
  return value
    .toLowerCase()
    .replace(NOISE, '')
    .replace(/[^a-z0-9]/g, '');
}

const AMBIGUOUS_CODES = new Set(['303']);

const BY_CODE = new Map(
  BANK_LOGOS.flatMap((entry) =>
    AMBIGUOUS_CODES.has(entry.code) ? [] : [[entry.code, entry.logo] as const]
  )
);

const BY_NAME = new Map(
  BANK_LOGOS.flatMap((entry) => {
    const key = normalise(entry.name);
    return key.length > 0 ? [[key, entry.logo] as const] : [];
  })
);

export function bankLogoFor(
  code: string | null | undefined,
  name: string | null | undefined
): number | undefined {
  if (code) {
    const byCode = BY_CODE.get(code.trim());
    if (byCode) return byCode;
  }
  if (name) {
    const key = normalise(name);
    if (key.length > 0) return BY_NAME.get(key);
  }
  return undefined;
}
