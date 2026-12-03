import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';

import { useIdempotency } from '@/hooks/useIdempotency';
import { useMoneyInvalidation } from '@/hooks/useMoney';
import { usePinGate } from '@/hooks/usePinGate';
import { AppError, isDefinitiveRejection } from '@/lib/errors';
import { mockWithdrawals } from '@/lib/mock/withdrawals';
import { haptics } from '@/lib/haptics';
import { useToast } from '@/store/ui';
import type { Bank, Quote } from '@/types/domain';
import { receiptHref } from '@/utils/receipt';

interface WithdrawalSubmissionOptions {
  bank: Bank | null;
  accountNumber: string;
  quote: Quote | null;
  lockedShortfall: boolean;
  clearQuote: () => void;
  resetResolution: () => void;
  onCompleted: () => void;
}

export function useWithdrawalSubmission({
  bank, accountNumber, quote, lockedShortfall, clearQuote, resetResolution, onCompleted,
}: WithdrawalSubmissionOptions) {
  const router = useRouter();
  const toast = useToast();
  const invalidateMoney = useMoneyInvalidation();
  const idempotency = useIdempotency<{
    quoteReference: string;
    bankCode: string;
    accountNumber: string;
  }>();
  const pin = usePinGate();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const withdraw = useMutation({
    mutationFn: (value: string) => {
      const intent = idempotency.current();
      if (!intent) throw new Error('No idempotency key for this transfer.');

      return mockWithdrawals.withdraw({ ...intent.body, pin: value }, intent.key);
    },
    onSuccess: (result) => {
      invalidateMoney();
      haptics.success();
      pin.dismiss();
      setConfirmOpen(false);
      idempotency.reset();
      router.replace(receiptHref(result.transaction));
      clearQuote();
      onCompleted();
    },
    onError: (error: unknown) => {
      pin.setSubmitting(false);

      if (!(error instanceof AppError)) {
        pin.setError('That did not go through. Try again.');
        return;
      }

      if (error.code === 'IDEMPOTENT_REQUEST_IN_PROGRESS') {
        pin.setError('Your last attempt is still going through. Give it a moment.');
        return;
      }

      if (error.code === 'IDEMPOTENCY_KEY_REUSED') {
        invalidateMoney();
        pin.dismiss();
        setConfirmOpen(false);
        clearQuote();
        idempotency.reset();
        toast.show({
          tone: 'warning',
          message: 'We could not confirm that one. Check your transactions before sending again.',
          duration: 7000,
        });
        return;
      }

      if (isDefinitiveRejection(error)) idempotency.rotate();

      const quoteDead =
        error.code === 'QUOTE_EXPIRED' ||
        error.code === 'QUOTE_ALREADY_USED' ||
        error.code === 'QUOTE_NOT_FOUND' ||
        error.code === 'PRICE_CHANGED';

      if (quoteDead) {
        pin.dismiss();
        setConfirmOpen(false);
        clearQuote();
        idempotency.reset();
        toast.show({ tone: 'warning', message: 'That price expired. Get a fresh one and confirm again.' });
        return;
      }

      switch (error.status) {
        case 402:
          pin.dismiss();
          setConfirmOpen(false);
          toast.show(
            lockedShortfall
              ? {
                  tone: 'warning',
                  message: 'That money is in your wallet but locked. Verify your identity to unlock it.',
                }
              : { tone: 'danger', message: 'Not enough available balance for this.' }
          );
          return;
        case 422:
          pin.dismiss();
          setConfirmOpen(false);
          resetResolution();
          toast.show({ tone: 'danger', message: 'That account is not valid. Check it and try again.' });
          return;
        case 423:
          pin.lock(error.retryAfter ?? 30 * 60);
          pin.setError('PIN locked.');
          return;
        case 403:
          if (error.code === 'PIN_INVALID') {
            pin.setError('That PIN is not right.');
            return;
          }
          pin.dismiss();
          setConfirmOpen(false);
          toast.show({ tone: 'danger', message: error.message });
          return;
        case 409:
          pin.dismiss();
          setConfirmOpen(false);
          toast.show({ tone: 'warning', message: error.message });
          return;
        default:
          pin.setError(error.message);
      }
    },
  });

  const openConfirmation = () => {
    if (!quote || !bank) return;
    idempotency.begin({ quoteReference: quote.reference, bankCode: bank.code, accountNumber });
    setConfirmOpen(true);
  };

  const closeConfirmation = () => {
    setConfirmOpen(false);
    idempotency.reset();
  };

  const proceedToPin = () => {
    setConfirmOpen(false);
    pin.present();
  };

  const submit = (value: string) => {
    pin.setSubmitting(true);
    withdraw.mutate(value);
  };

  return { confirmOpen, pin, openConfirmation, closeConfirmation, proceedToPin, submit };
}
