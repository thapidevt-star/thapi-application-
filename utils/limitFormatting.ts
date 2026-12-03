import type { Currency } from '@/types/domain';

export function formatCeiling(
  value: number | null,
  currency: Currency,
  format: (minor: number, currency: Currency) => string,
  unlimitedLabel = 'Unlimited'
): string {
  return value === null ? unlimitedLabel : format(value, currency);
}

export function isLockedShortfall(attempted: number, spendable: number, locked: number): boolean {
  return locked > 0 && attempted > spendable && attempted <= spendable + locked;
}
