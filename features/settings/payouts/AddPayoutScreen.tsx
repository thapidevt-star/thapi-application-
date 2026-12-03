import { useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Landmark } from 'lucide-react-native';

import { PinSheet } from '@/components/shared/PinSheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { GUTTER, KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { BankPicker } from '@/components/wallet/BankPicker';
import { useBanks } from '@/hooks/useBanks';
import { useIdempotency } from '@/hooks/useIdempotency';
import { usePinGate } from '@/hooks/usePinGate';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { mockPayouts } from '@/lib/mock/accountSetup';
import { errorMessage } from '@/lib/errors';
import type { Bank } from '@/types/domain';
import { PAYOUTS_KEY } from './usePayoutAccounts';

export default function AddPayoutScreen() {
  const router = useRouter();
  const client = useQueryClient();
  const { colors } = useTheme();
  const { status, user, atLeastTier } = useSession();
  const banks = useBanks();
  const pin = usePinGate();
  const idempotency = useIdempotency<{ bankCode: string; accountNumber: string }>();
  const [bank, setBank] = useState<Bank>();
  const [number, setNumber] = useState('');
  const [picker, setPicker] = useState(false);
  const ready = Boolean(bank && /^\d{10}$/.test(number));

  const save = useMutation({
    mutationFn: (value: string) => {
      if (!bank) throw new Error('Choose a bank to continue.');
      const key = idempotency.begin({ bankCode: bank.code, accountNumber: number }).key;
      return mockPayouts.add({ bankCode: bank.code, bankName: bank.name, accountNumber: number }, value, key);
    },
    onSuccess: () => {
      pin.dismiss();
      void client.invalidateQueries({ queryKey: PAYOUTS_KEY });
      router.replace('/settings/payout');
    },
    onError: (error) => {
      pin.setSubmitting(false);
      pin.setError(errorMessage(error));
    },
  });

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!atLeastTier('TIER_2')) return <Redirect href="/kyc" />;

  return (
    <Screen>
      <ScreenHeader title="Add bank account" />
      <KeyboardScroll
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: 16, gap: 16 }}
        footer={<Button fullWidth size="lg" label="Confirm account" disabled={!ready} onPress={pin.present} />}
      >
        <AppText variant="body" tone="muted">The account name should match your verified name.</AppText>
        <Button label={bank?.name ?? 'Choose a bank'} onPress={() => setPicker(true)} variant="surface"
          style={{ backgroundColor: colors.inputSurface, borderColor: colors.inputBorder }}
          icon={({ color, size }) => <ChevronDown color={color} size={size} />} iconPosition="right" />
        <Input label="Account number" value={number} onChangeText={(value) => setNumber(value.replace(/\D/g, '').slice(0, 10))}
          keyboardType="number-pad" placeholder="0123456789" maxLength={10}
          leading={({ size, color }) => <Landmark size={size} color={color} strokeWidth={1.6} />} />
        {ready ? <AppText variant="label" tone="accent">{user?.firstName} {user?.lastName}</AppText> : null}
      </KeyboardScroll>
      <BankPicker open={picker} onClose={() => setPicker(false)} banks={banks.data ?? []} selectedCode={bank?.code ?? null}
        onSelect={setBank} loading={banks.isLoading} error={banks.error} onRetry={() => void banks.refetch()} />
      <PinSheet gate={pin} subtitle="Confirm the bank account with your PIN." onSubmit={(value) => {
        pin.setSubmitting(true);
        save.mutate(value);
      }} />
    </Screen>
  );
}
