import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';

import { useBankGuess } from '@/hooks/useBankGuess';
import { useBanks } from '@/hooks/useBanks';
import { AppError } from '@/lib/errors';
import { mockWithdrawals } from '@/lib/mock/withdrawals';
import { haptics } from '@/lib/haptics';
import type { PayoutAccount } from '@/types/domain/accountSetup';
import type { Bank, ResolvedAccount } from '@/types/domain';
import { accountNumberSchema } from '@/utils/validate';

export function useWithdrawalRecipient() {
  const banks = useBanks();
  const [bank, setBank] = useState<Bank | null>(null);
  const [bankChosen, setBankChosen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [accountNumber, setAccountNumber] = useState('');
  const [resolved, setResolved] = useState<ResolvedAccount | null>(null);
  const [confirmedName, setConfirmedName] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const resetResolution = useCallback(() => {
    setResolved(null);
    setConfirmedName(false);
    setResolveError(null);
  }, []);

  const guess = useBankGuess({
    accountNumber,
    banks: banks.data ?? [],
    enabled: bank === null,
  });

  const resolve = useMutation({
    mutationFn: () => mockWithdrawals.resolve({ accountNumber, bankCode: bank?.code as string }),
    onSuccess: (result) => {
      setResolved(result);
      setResolveError(null);
    },
    onError: (error: unknown) => {
      setResolved(null);
      if (error instanceof AppError && (error.status === 422 || error.status === 404)) {
        setResolveError(`That account number is not valid for ${bank?.name ?? 'that bank'}.`);
        return;
      }
      setResolveError(error instanceof AppError ? error.message : 'Could not check that account.');
    },
  });

  useEffect(() => {
    if (!bank) return;
    if (!accountNumberSchema.safeParse(accountNumber).success) return;
    if (resolved || resolve.isPending) return;
    resolve.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountNumber, bank?.code]);

  useEffect(() => {
    if (bank || guess.searching || guess.matches.length !== 1) return;
    const [only] = guess.matches;
    setBank(only.bank);
    setResolved({ accountName: only.accountName, accountNumber, bankCode: only.bank.code });
    haptics.selection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank, guess.matches, guess.searching]);

  const selectBank = useCallback(
    (next: Bank, chosen: boolean, accountName?: string) => {
      setBank(next);
      setBankChosen(chosen);
      resetResolution();
      if (accountName) setResolved({ accountName, accountNumber, bankCode: next.code });
    },
    [accountNumber, resetResolution]
  );
  const selectPayout = (entry: PayoutAccount) => {
    const next = { name: entry.bankName, code: entry.bankCode };
    resetResolution();
    setAccountNumber(entry.accountNumber);
    setBank(next);
    setBankChosen(true);
    setResolved({ accountName: entry.accountName, accountNumber: entry.accountNumber, bankCode: entry.bankCode });
  };
  const changeAccountNumber = (text: string) => {
    setAccountNumber(text.replace(/\D/g, '').slice(0, 10));
    resetResolution();
    if (!bankChosen) setBank(null);
  };

  const showingMatches = bank === null && (guess.searching || guess.matches.length > 0);

  const bankHint = guess.exhausted
    ? 'Select the bank for this account number.'
    : null;
  return {
    banks, bank, accountNumber, resolved, confirmedName, resolveError,
    pickerOpen, setPickerOpen, guess, showingMatches, bankHint,
    changeAccountNumber, selectBank, selectPayout, resetResolution,
    confirmName: () => setConfirmedName(true),
    resolving: resolve.isPending,
  };
}
