import { AppError, CLIENT_CODES, isDefinitiveRejection } from '@/lib/errors';
import { isLockedShortfall } from '@/utils/limitFormatting';
import type { useIdempotency } from '@/hooks/useIdempotency';
import type { useWallet } from '@/hooks/useMoney';
import type { usePinGate } from '@/hooks/usePinGate';
import type { useToast } from '@/store/ui';
import type { Quote } from '@/types/domain';

interface BillPaymentErrorContext {
  pin: ReturnType<typeof usePinGate>;
  wallet: ReturnType<typeof useWallet>;
  idempotency: Pick<ReturnType<typeof useIdempotency<{ quoteReference: string }>>, 'reset' | 'rotate'>;
  quote: Quote | null;
  toast: ReturnType<typeof useToast>;
  setConfirmOpen: (open: boolean) => void;
  setQuote: (quote: Quote | null) => void;
  invalidateMoney: () => void;
  reprice: () => void;
}

export function handleBillPaymentError(error: unknown, {
  pin, wallet, idempotency, quote, toast, setConfirmOpen, setQuote, invalidateMoney, reprice,
}: BillPaymentErrorContext) {
  pin.setSubmitting(false);

  if (!(error instanceof AppError)) {
    pin.setError('That did not go through. Try again.');
    return;
  }

  if (error.code === CLIENT_CODES.timeout) {
    invalidateMoney();
    pin.setError(error.message);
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
    setQuote(null);
    idempotency.reset();
    toast.show({
      tone: 'warning',
      message: 'We could not confirm that one. Check your transactions before paying again.',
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
    setQuote(null);
    idempotency.reset();
    toast.show({
      tone: 'warning',
      message:
        error.code === 'PRICE_CHANGED'
          ? 'The price changed. Check the new total before confirming.'
          : 'That price expired. Getting you a fresh one.',
    });
    reprice();
    return;
  }

  switch (error.code) {
    case 'PIN_INVALID':
    case 'INVALID_PIN':
      pin.setError('That PIN is not right.');
      return;

    case 'PIN_LOCKED':
      pin.lock(error.retryAfter ?? 30 * 60);
      pin.setError('PIN locked.');
      return;

    case 'INSUFFICIENT_BALANCE': {
      pin.dismiss();
      setConfirmOpen(false);
      const attempted = quote?.totalDebit ?? 0;
      const locked = isLockedShortfall(attempted, wallet.available.amount, wallet.locked.amount);
      toast.show({
        tone: locked ? 'warning' : 'danger',
        message: locked
          ? 'That money is in your wallet but locked. Verify your identity to unlock it.'
          : 'Not enough available balance for this.',
      });
      return;
    }

    case 'LIMIT_EXCEEDED':
      pin.dismiss();
      setConfirmOpen(false);
      toast.show({ tone: 'warning', message: error.message });
      return;

    case 'RATE_LIMITED':
      pin.setError(
        error.retryAfter
          ? `Too many attempts. Try again in ${error.retryAfter}s.`
          : 'Too many attempts. Give it a moment.'
      );
      return;

    case 'SERVICE_IN_MAINTENANCE':
    case 'PROVIDER_CIRCUIT_OPEN':
      pin.dismiss();
      setConfirmOpen(false);
      setQuote(null);
      toast.show({
        tone: 'warning',
        message: 'That biller is down right now. Nothing was charged.',
      });
      return;

  }

  switch (error.status) {
    case 402:
      pin.dismiss();
      setConfirmOpen(false);
      toast.show({ tone: 'danger', message: 'Not enough available balance for this.' });
      return;
    case 423:
      pin.lock(error.retryAfter ?? 30 * 60);
      pin.setError('PIN locked.');
      return;
    case 403:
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
}
