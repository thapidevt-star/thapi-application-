import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBillPayment } from '@/hooks/useBillPayment';
import { useDebounced } from '@/hooks/useDebounced';
import { useWallet } from '@/hooks/useMoney';
import { useProviders, type Provider } from '@/hooks/useProviders';
import { matchBiller, networkCodeFor } from '@/constants/billers';
import { detectNetwork, NIGERIAN_PHONE, phoneDigits } from '@/utils/validate';
import { formatMinor } from '@/utils/money';

export function useAirtime() {
  const wallet = useWallet('NGN');
  const flow = useBillPayment();

  const networks = useProviders('AIRTIME');

  const [phone, setPhone] = useState('');
  const [provider, setProvider] = useState<Provider | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [touchedNetwork, setTouchedNetwork] = useState(false);

  const debouncedAmount = useDebounced(amount, 400);
  const expiresIn = flow.expiresIn;

  const phoneValid = NIGERIAN_PHONE.test(phoneDigits(phone));
  const detected = detectNetwork(phone);

  useEffect(() => {
    if (touchedNetwork) return;
    const code = networkCodeFor(detected, 'AIRTIME');
    if (!code) return;
    const match = networks.providers.find(
      (entry) => matchBiller('AIRTIME', entry.code, entry.name)?.code === code
    );
    if (match && match.id !== provider?.id) setProvider(match);
  }, [detected, networks.providers, provider?.id, touchedNetwork]);

  const ready = Boolean(provider && phoneValid && debouncedAmount && debouncedAmount > 0);

  useEffect(() => {
    if (!ready || !provider || !debouncedAmount) return;
    flow.requestQuote({
      txType: 'BILL_AIRTIME',
      serviceId: provider.id,
      amount: debouncedAmount,
      beneficiary: phoneDigits(phone),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedAmount, phone, ready, provider?.id]);

  const requote = useCallback(() => {
    if (!provider || !amount) return;
    flow.requestQuote({
      txType: 'BILL_AIRTIME',
      serviceId: provider.id,
      amount,
      beneficiary: phoneDigits(phone),
    });
  }, [amount, flow, phone, provider]);

  const confirmLines = useMemo(() => {
    if (!flow.quote) return [];
    const { currency } = flow.quote;
    return [
      { label: 'To', value: phoneDigits(phone) },
      { label: 'Network', value: provider?.name ?? '—' },
      { label: 'Airtime', value: formatMinor(flow.quote.amount, currency) },
      ...flow.quote.fees.map((fee) => ({
        label: fee.label,
        value: formatMinor(fee.amount, currency),
        muted: true,
      })),
      { label: 'Total', value: formatMinor(flow.quote.totalDebit, currency), emphasis: true },
    ];
  }, [flow.quote, phone, provider?.name]);

  const insufficient =
    flow.quote !== null && flow.quote.totalDebit > wallet.available.amount;

  return {
    wallet,
    flow,
    networks,
    phone,
    setPhone,
    provider,
    setProvider,
    amount,
    setAmount,
    touchedNetwork,
    setTouchedNetwork,
    expiresIn,
    phoneValid,
    detected,
    requote,
    confirmLines,
    insufficient,
  };
}
