import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useBillPayment } from '@/hooks/useBillPayment';
import { useDebounced } from '@/hooks/useDebounced';
import { useWallet } from '@/hooks/useMoney';
import { useSession } from '@/hooks/useSession';
import { useProviders, type Provider } from '@/hooks/useProviders';
import { mockBills } from '@/lib/mock/bills';
import { AppError } from '@/lib/errors';
import type { BillVariant, VerifyBillResult } from '@/types/domain';
import { formatMinor } from '@/utils/money';
import { titleCaseName } from '@/utils/mask';

type MeterType = Extract<BillVariant, 'prepaid' | 'postpaid'>;

export function useElectricity() {
  const wallet = useWallet('NGN');
  const { user } = useSession();

  const discos = useProviders('ELECTRICITY');

  const [provider, setProvider] = useState<Provider | null>(null);
  const [variant, setVariant] = useState<MeterType | null>(null);
  const [meter, setMeter] = useState('');
  const [verified, setVerified] = useState<VerifyBillResult | null>(null);
  const [confirmedName, setConfirmedName] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const flow = useBillPayment(variant ?? undefined);

  const debouncedAmount = useDebounced(amount, 400);
  const expiresIn = flow.expiresIn;

  const resetVerification = useCallback(() => {
    setVerified(null);
    setConfirmedName(false);
    setVerifyError(null);
    setAmount(null);
    flow.reset();
  }, [flow]);

  useEffect(() => {
    setVariant(null);
    resetVerification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider?.id]);

  const verify = useMutation({
    mutationFn: () =>
      mockBills.verify({
        serviceId: provider?.id as string,
        beneficiary: meter.trim(),
        variant: variant ?? undefined,
      }),
    onSuccess: (result) => {
      if (!result.valid || !result.name) {
        setVerified(null);
        setVerifyError(
          `We could not find that meter number with ${provider?.name ?? 'this provider'}. Check the digits and try again.`
        );
        return;
      }
      setVerified(result);
      setVerifyError(null);
    },
    onError: (error: unknown) => {
      setVerified(null);
      if (error instanceof AppError && error.code === 'SERVICE_IN_MAINTENANCE') {
        setVerifyError(`${provider?.name ?? 'This biller'} is down for maintenance. Try again later.`);
        return;
      }
      setVerifyError(error instanceof AppError ? error.message : 'Could not check that meter.');
    },
  });

  const canVerify = Boolean(provider && variant && meter.trim().length >= 3);

  useEffect(() => {
    if (!confirmedName || !provider || !variant || !debouncedAmount) return;
    flow.requestQuote({
      txType: 'BILL_ELECTRICITY',
      serviceId: provider.id,
      amount: debouncedAmount,
      beneficiary: meter.trim(),
      beneficiaryName: verified?.name ?? undefined,
      variant,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmedName, debouncedAmount, meter, provider?.id, variant]);

  const requote = useCallback(() => {
    if (!confirmedName || !provider || !variant || !amount) return;
    flow.requestQuote({
      txType: 'BILL_ELECTRICITY',
      serviceId: provider.id,
      amount,
      beneficiary: meter.trim(),
      beneficiaryName: verified?.name ?? undefined,
      variant,
    });
  }, [amount, confirmedName, flow, meter, provider, variant, verified?.name]);

  const confirmLines = useMemo(() => {
    if (!flow.quote) return [];
    const { currency } = flow.quote;
    return [
      { label: 'Meter', value: meter.trim() },
      { label: 'Name', value: verified?.name ? titleCaseName(verified.name) : '—' },
      { label: 'Provider', value: provider?.name ?? '—' },
      { label: 'Type', value: variant === 'prepaid' ? 'Prepaid' : 'Postpaid' },
      { label: 'Units', value: formatMinor(flow.quote.amount, currency) },
      ...flow.quote.fees.map((fee) => ({
        label: fee.label,
        value: formatMinor(fee.amount, currency),
        muted: true,
      })),
      { label: 'Total', value: formatMinor(flow.quote.totalDebit, currency), emphasis: true },
    ];
  }, [flow.quote, meter, provider?.name, variant, verified?.name]);

  const insufficient = flow.quote !== null && flow.quote.totalDebit > wallet.available.amount;

  return {
    wallet,
    user,
    discos,
    provider,
    setProvider,
    variant,
    setVariant,
    meter,
    setMeter,
    verified,
    confirmedName,
    setConfirmedName,
    amount,
    setAmount,
    verifyError,
    flow,
    expiresIn,
    resetVerification,
    verify,
    canVerify,
    requote,
    confirmLines,
    insufficient,
  };
}
