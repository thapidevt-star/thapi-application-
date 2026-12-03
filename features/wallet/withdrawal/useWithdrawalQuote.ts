import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';

import { useQuoteCountdown } from '@/hooks/useCountdown';
import { useDebounced } from '@/hooks/useDebounced';
import { useLimits } from '@/hooks/useLimits';
import { useWallet } from '@/hooks/useMoney';
import { isLockedShortfall } from '@/utils/limitFormatting';
import { mockWithdrawals } from '@/lib/mock/withdrawals';
import type { Quote } from '@/types/domain';
import { formatMinor } from '@/utils/money';

export function useWithdrawalQuote(amount: number | null) {
  const wallet = useWallet('NGN');
  const [price, setPrice] = useState<Quote | null>(null);
  const quote = price?.amount === amount ? price : null;
  const debouncedAmount = useDebounced(amount, 400);
  const expiresIn = useQuoteCountdown(quote);

  const limits = useLimits('NGN');
  const maximumAmount = wallet.isSuccess && limits.isSuccess
    ? mockWithdrawals.maximumAmount(wallet.available.amount, limits.data)
    : 0;
  const { mutate, reset, variables, error, isPending } = useMutation({
    mutationFn: (value: number) => mockWithdrawals.quote({ amount: value }),
  });
  const requestQuote = useCallback((value: number) => {
    mutate(value, { onSuccess: setPrice, onError: () => setPrice(null) });
  }, [mutate]);
  const clearQuote = useCallback(() => {
    reset();
    setPrice(null);
  }, [reset]);

  const limitError = useMemo(() => {
    if (!amount || !limits.data) return null;
    const { limits: caps, dailyRemaining, monthlyRemaining } = limits.data;

    if (caps.maxPerTransaction !== null && amount > caps.maxPerTransaction) {
      return `The most you can send in one go is ${formatMinor(caps.maxPerTransaction, 'NGN')}.`;
    }
    if (dailyRemaining !== null && amount > dailyRemaining) {
      return `You have ${formatMinor(dailyRemaining, 'NGN')} of transfers left today. This does not affect paying bills. Resets at midnight Lagos time.`;
    }
    if (monthlyRemaining !== null && amount > monthlyRemaining) {
      return `You have ${formatMinor(monthlyRemaining, 'NGN')} of transfers left this month.`;
    }
    return null;
  }, [amount, limits.data]);

  useEffect(() => {
    if (debouncedAmount !== amount || !debouncedAmount || limitError) return;
    requestQuote(debouncedAmount);
  }, [amount, debouncedAmount, limitError, requestQuote]);

  const insufficient = quote !== null && quote.totalDebit > wallet.available.amount;
  const lockedShortfall =
    quote !== null &&
    isLockedShortfall(quote.totalDebit, wallet.available.amount, wallet.locked.amount);
  const canContinue =
    quote !== null &&
    !insufficient &&
    !limitError &&
    (expiresIn === null || expiresIn > 0);

  return {
    amount,
    wallet,
    maximumAmount,
    quote,
    expiresIn,
    limitError,
    insufficient,
    lockedShortfall,
    canContinue,
    quoting: !limitError && Boolean(amount) && (amount !== debouncedAmount || (variables === amount && isPending)),
    quoteError: !limitError && variables === amount ? error : null,
    clearQuote,
    requote: () => { if (amount && !limitError) requestQuote(amount); },
  };
}
