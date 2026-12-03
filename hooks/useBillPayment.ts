import { handleBillPaymentError } from '@/features/bills/payment/handleBillPaymentError';
import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { haptics } from '@/lib/haptics';
import { mockBills } from '@/lib/mock/bills';
import { rememberReceiptToken } from '@/lib/receiptTokens';
import { useQuoteCountdown } from './useCountdown';
import { useIdempotency } from './useIdempotency';
import { useMoneyInvalidation, useWallet } from './useMoney';
import { usePinGate } from './usePinGate';
import { useToast } from '@/store/ui';
import type { BillQuoteBody, BillVariant, Quote } from '@/types/domain';
import { receiptHref } from '@/utils/receipt';

export interface BillPaymentFlow {
  quote: Quote | null;
  quoting: boolean;
  quoteError: unknown;
  expiresIn: number | null;
  stale: boolean;

  confirmOpen: boolean;
  pin: ReturnType<typeof usePinGate>;
  paying: boolean;

  requestQuote: (body: BillQuoteBody) => void;
  requote: () => void;
  openConfirm: () => void;
  closeConfirm: () => void;
  proceedToPin: () => void;
  pay: (pin: string) => void;
  reset: () => void;
}

export function useBillPayment(variant?: BillVariant): BillPaymentFlow {
  const router = useRouter();
  const toast = useToast();
  const invalidateMoney = useMoneyInvalidation();
  const idempotency = useIdempotency<{ quoteReference: string }>();
  const pin = usePinGate();
  const wallet = useWallet('NGN');

  const [quote, setQuote] = useState<Quote | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const lastBody = useRef<BillQuoteBody | null>(null);

  const quoteMutation = useMutation({
    mutationFn: (body: BillQuoteBody) => mockBills.quote(body),
    onSuccess: (result) => setQuote(result),
    onError: () => setQuote(null),
  });

  const { mutate: runQuote } = quoteMutation;

  const requestQuote = useCallback(
    (body: BillQuoteBody) => {
      lastBody.current = body;
      runQuote(body);
    },
    [runQuote]
  );

  const reprice = useCallback(() => {
    const body = lastBody.current;
    if (!body) return;
    runQuote(body);
  }, [runQuote]);

  const payMutation = useMutation({
    mutationFn: ({ pin: value }: { pin: string }) => {
      const intent = idempotency.current();
      if (!intent) throw new Error('No idempotency key for this payment.');
      return mockBills.pay({ ...intent.body, pin: value, variant }, intent.key);
    },
    onSuccess: (result) => {
      invalidateMoney();
      haptics.success();

      rememberReceiptToken(result.transaction.reference, result.token);

      pin.dismiss();
      setConfirmOpen(false);
      idempotency.reset();

      router.replace(receiptHref(result.transaction));
    },
    onError: (error: unknown) => handleBillPaymentError(error, {
      pin, wallet, idempotency, quote, toast, setConfirmOpen, setQuote, invalidateMoney, reprice,
    }),
  });

  const openConfirm = useCallback(() => {
    if (!quote) return;
    idempotency.begin({ quoteReference: quote.reference });
    setConfirmOpen(true);
  }, [idempotency, quote]);

  const closeConfirm = useCallback(() => {
    setConfirmOpen(false);
    idempotency.reset();
  }, [idempotency]);

  const proceedToPin = useCallback(() => {
    setConfirmOpen(false);
    pin.present();
  }, [pin]);

  const pay = useCallback(
    (value: string) => {
      if (!idempotency.current()) return;
      pin.setSubmitting(true);
      payMutation.mutate({ pin: value });
    },
    [idempotency, payMutation, pin]
  );

  const reset = useCallback(() => {
    setQuote(null);
    setConfirmOpen(false);
    pin.dismiss();
    idempotency.reset();
    lastBody.current = null;
  }, [idempotency, pin]);

  const expiresIn = useQuoteCountdown(quote);

  return {
    quote,
    quoting: quoteMutation.isPending,
    quoteError: quoteMutation.error,
    expiresIn,
    stale: quote !== null && expiresIn !== null && expiresIn <= 0,
    confirmOpen,
    pin,
    paying: payMutation.isPending,
    requestQuote,
    requote: reprice,
    openConfirm,
    closeConfirm,
    proceedToPin,
    pay,
    reset,
  };
}
