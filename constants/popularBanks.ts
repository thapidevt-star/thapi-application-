import type { Bank } from '@/types/domain';

export interface PopularBank {
  key: string;
  match: RegExp;
  cbnCode?: string;
}

export const POPULAR_BANKS: PopularBank[] = [
  { key: 'opay', match: /\bopay\b|paycom/i },
  { key: 'palmpay', match: /palmpay/i },
  { key: 'moniepoint', match: /moniepoint/i },
  { key: 'kuda', match: /\bkuda\b/i },
  { key: 'gtb', match: /guaranty\s*trust|gtbank/i, cbnCode: '058' },
  { key: 'access', match: /^access bank(?!.*(diamond|microfinance))/i, cbnCode: '044' },
  { key: 'firstbank', match: /^first bank\b|first bank of nigeria/i, cbnCode: '011' },
  { key: 'uba', match: /united bank for africa|^uba\b/i, cbnCode: '033' },
  { key: 'zenith', match: /^zenith bank/i, cbnCode: '057' },
  { key: 'fidelity', match: /^fidelity bank/i, cbnCode: '070' },
  { key: 'fcmb', match: /first city monument|\bfcmb\b/i, cbnCode: '214' },
  { key: 'union', match: /^union bank/i, cbnCode: '032' },
  { key: 'sterling', match: /^sterling bank/i, cbnCode: '232' },
  { key: 'stanbic', match: /stanbic/i, cbnCode: '221' },
  { key: 'wema', match: /^wema bank|^alat\b/i, cbnCode: '035' },
  { key: 'ecobank', match: /^ecobank/i, cbnCode: '050' },
];

export interface PopularBankMatch extends PopularBank {
  bank: Bank;
}

export function popularBanksIn(banks: Bank[]): PopularBankMatch[] {
  if (banks.length === 0) return [];

  return POPULAR_BANKS.flatMap((entry) => {
    const bank = banks.find((candidate) => entry.match.test(candidate.name));
    return bank ? [{ ...entry, bank }] : [];
  });
}
