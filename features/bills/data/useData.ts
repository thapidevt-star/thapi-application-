import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBillPayment } from '@/hooks/useBillPayment';
import { useBillVariations } from '@/hooks/useBills';
import { useWallet } from '@/hooks/useMoney';
import { useSession } from '@/hooks/useSession';
import { useProviders, type Provider } from '@/hooks/useProviders';
import { AppError } from '@/lib/errors';
import { matchBiller, networkCodeFor } from '@/constants/billers';
import type { BillVariation } from '@/types/domain';
import { detectNetwork, NIGERIAN_PHONE, phoneDigits } from '@/utils/validate';
import { formatMinor } from '@/utils/money';

export function useData() {
  const wallet = useWallet('NGN');
  const { user } = useSession();
  const flow = useBillPayment();

  const networks = useProviders('DATA');

  const [phone, setPhone] = useState('');
  const [provider, setProvider] = useState<Provider | null>(null);
  const [variation, setVariation] = useState<BillVariation | null>(null);
  const [touchedNetwork, setTouchedNetwork] = useState(false);

  const variations = useBillVariations(provider ? provider.id : null);
  const expiresIn = flow.expiresIn;

  const phoneValid = NIGERIAN_PHONE.test(phoneDigits(phone));
  const detected = detectNetwork(phone);

  useEffect(() => {
    if (touchedNetwork) return;
    const code = networkCodeFor(detected, 'DATA');
    if (!code) return;
    const match = networks.providers.find(
      (entry) => matchBiller('DATA', entry.code, entry.name)?.code === code
    );
    if (match && match.id !== provider?.id) setProvider(match);
  }, [detected, networks.providers, provider?.id, touchedNetwork]);

  useEffect(() => {
    setVariation(null);
  }, [provider?.id]);

  const requote = useCallback(() => {
    if (!provider || !variation || !phoneValid) return;
    flow.requestQuote({
      txType: 'BILL_DATA',
      serviceId: provider.id,
      variationId: variation.id,
      beneficiary: phoneDigits(phone),
    });
  }, [flow, phone, phoneValid, provider, variation]);

  useEffect(() => {
    if (!provider || !variation || !phoneValid) return;
    flow.requestQuote({
      txType: 'BILL_DATA',
      serviceId: provider.id,
      variationId: variation.id,
      beneficiary: phoneDigits(phone),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variation?.id, phone, phoneValid]);

  const confirmLines = useMemo(() => {
    if (!flow.quote) return [];
    const { currency } = flow.quote;
    return [
      { label: 'To', value: phoneDigits(phone) },
      { label: 'Network', value: provider?.name ?? '—' },
      { label: 'Plan', value: variation?.name ?? '—' },
      { label: 'Plan price', value: formatMinor(flow.quote.amount, currency) },
      ...flow.quote.fees.map((fee) => ({
        label: fee.label,
        value: formatMinor(fee.amount, currency),
        muted: true,
      })),
      { label: 'Total', value: formatMinor(flow.quote.totalDebit, currency), emphasis: true },
    ];
  }, [flow.quote, phone, provider?.name, variation?.name]);

  const planGone =
    flow.quoteError instanceof AppError && flow.quoteError.code === 'PLAN_UNAVAILABLE';

  const refreshPlans = useCallback(() => {
    setVariation(null);
    void variations.refetch();
  }, [variations]);

  const insufficient = flow.quote !== null && flow.quote.totalDebit > wallet.available.amount;

  return {
    user,
    flow,
    networks,
    phone,
    setPhone,
    provider,
    setProvider,
    variation,
    setVariation,
    touchedNetwork,
    setTouchedNetwork,
    variations,
    expiresIn,
    phoneValid,
    detected,
    requote,
    confirmLines,
    planGone,
    refreshPlans,
    insufficient,
  };
}
