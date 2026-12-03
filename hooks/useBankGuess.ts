import { useMemo } from 'react';

import { popularBanksIn } from '@/constants/popularBanks';
import { SAMPLE_RECIPIENT_NAME } from '@/lib/mock/withdrawals';
import type { Bank } from '@/types/domain';
import { isNubanForBank, looksLikePhoneAccount } from '@/utils/nuban';
import { accountNumberSchema } from '@/utils/validate';

export interface BankGuess {
  bank: Bank;
  accountName: string;
}

export function useBankGuess({
  accountNumber,
  banks,
  enabled = true,
}: {
  accountNumber: string;
  banks: Bank[];
  enabled?: boolean;
}) {
  return useMemo(() => {
    const ready = enabled && accountNumberSchema.safeParse(accountNumber).success;
    const candidates = ready ? popularBanksIn(banks) : [];
    const match = candidates.find(({ cbnCode }) =>
      cbnCode ? isNubanForBank(accountNumber, cbnCode) : looksLikePhoneAccount(accountNumber)
    );

    return {
      matches: match ? [{ bank: match.bank, accountName: SAMPLE_RECIPIENT_NAME }] : [],
      searching: false,
      exhausted: ready && !match,
    };
  }, [accountNumber, banks, enabled]);
}
