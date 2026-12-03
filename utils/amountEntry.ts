import type { Currency } from '@/types/domain';
import { formatMinor, parseMajorToMinor } from './money';

export function appendAmountDigit(input: string, key: string): string {
  if (!/^[0-9.]$/.test(key)) return input;
  const next = key === '.' && !input ? '0.' : input === '0' && key !== '.' ? key : input + key;
  const amount = parseMajorToMinor(next);
  return amount !== null && Number.isSafeInteger(amount) ? next : input;
}

export function formatAmountEntry(input: string, currency: Currency): string {
  const [whole, fraction] = input.split('.');
  const amount = formatMinor(parseMajorToMinor(whole) ?? 0, currency, { compactZeroMinor: true });
  return fraction === undefined ? amount : `${amount}.${fraction}`;
}
