import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useBillPayment } from '@/hooks/useBillPayment';
import { useBillVariations } from '@/hooks/useBills';
import { useWallet } from '@/hooks/useMoney';
import { useSession } from '@/hooks/useSession';
import { useProviders, type Provider } from '@/hooks/useProviders';
import { mockBills } from '@/lib/mock/bills';
import { AppError } from '@/lib/errors';
import type { BillVariant, BillVariation, VerifyBillResult } from '@/types/domain';
import { formatMinor } from '@/utils/money';
import { titleCaseName } from '@/utils/mask';

type CableVariant = Extract<BillVariant, 'renew' | 'change'>;

export function useCable() {
  const wallet = useWallet('NGN');
  const { user } = useSession();

  const catalogue = useProviders('CABLE');

  const [provider, setProvider] = useState<Provider | null>(null);
  const [variant, setVariant] = useState<CableVariant>('renew');
  const [variation, setVariation] = useState<BillVariation | null>(null);
  const [smartcard, setSmartcard] = useState('');
  const [verified, setVerified] = useState<VerifyBillResult | null>(null);
  const [confirmedName, setConfirmedName] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const flow = useBillPayment(variant);
  const variations = useBillVariations(provider ? provider.id : null);
  const expiresIn = flow.expiresIn;

  const resetVerification = useCallback(() => {
    setVerified(null);
    setConfirmedName(false);
    setVerifyError(null);
    flow.reset();
  }, [flow]);

  useEffect(() => {
    setVariation(null);
    setSmartcard('');
    resetVerification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider?.id]);

  const verify = useMutation({
    mutationFn: () =>
      mockBills.verify({
        serviceId: provider?.id as string,
        beneficiary: smartcard.trim(),
      }),
    onSuccess: (result) => {
      if (!result.valid || !result.name) {
        setVerified(null);
        setVerifyError(
          `We could not find that smartcard number with ${provider?.name ?? 'this provider'}. Check the digits and try again.`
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
      setVerifyError(error instanceof AppError ? error.message : 'Could not check that smartcard.');
    },
  });

  const canVerify = Boolean(provider && smartcard.trim().length >= 3);

  const requote = useCallback(() => {
    if (!provider || !confirmedName || !variation) return;
    flow.requestQuote({
      txType: 'BILL_CABLE',
      serviceId: provider.id,
      variationId: variation.id,
      beneficiary: smartcard.trim(),
      beneficiaryName: verified?.name ?? undefined,
      variant,
    });
  }, [confirmedName, flow, provider, smartcard, variant, variation, verified?.name]);

  useEffect(() => {
    if (!provider || !confirmedName || !variation) return;
    flow.requestQuote({
      txType: 'BILL_CABLE',
      serviceId: provider.id,
      variationId: variation.id,
      beneficiary: smartcard.trim(),
      beneficiaryName: verified?.name ?? undefined,
      variant,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmedName, variation?.id, smartcard, variant]);

  const confirmLines = useMemo(() => {
    if (!flow.quote) return [];
    const { currency } = flow.quote;
    return [
      { label: 'Smartcard', value: smartcard.trim() },
      { label: 'Name', value: verified?.name ? titleCaseName(verified.name) : '—' },
      { label: 'Provider', value: provider?.name ?? '—' },
      { label: 'Package', value: variation?.name ?? '—' },
      { label: 'Package price', value: formatMinor(flow.quote.amount, currency) },
      ...flow.quote.fees.map((fee) => ({
        label: fee.label,
        value: formatMinor(fee.amount, currency),
        muted: true,
      })),
      { label: 'Total', value: formatMinor(flow.quote.totalDebit, currency), emphasis: true },
    ];
  }, [flow.quote, provider?.name, smartcard, variation?.name, verified?.name]);

  const planGone =
    flow.quoteError instanceof AppError && flow.quoteError.code === 'PLAN_UNAVAILABLE';

  const refreshPackages = useCallback(() => {
    setVariation(null);
    void variations.refetch();
  }, [variations]);

  const insufficient = flow.quote !== null && flow.quote.totalDebit > wallet.available.amount;

  return {
    user,
    catalogue,
    provider,
    setProvider,
    variant,
    setVariant,
    variation,
    setVariation,
    smartcard,
    setSmartcard,
    verified,
    confirmedName,
    setConfirmedName,
    verifyError,
    flow,
    variations,
    expiresIn,
    resetVerification,
    verify,
    canVerify,
    requote,
    confirmLines,
    planGone,
    refreshPackages,
    insufficient,
  };
}
