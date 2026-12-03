import { View } from 'react-native';

import { KycGate } from '@/components/shared/KycGate';
import { useKycGate } from '@/hooks/useKycGate';
import { EmptyState } from '@/components/ui/EmptyState';
import { Redirect, useRouter } from 'expo-router';
import { usePayoutAccounts } from '@/features/settings/payouts/usePayoutAccounts';
import { useSession } from '@/hooks/useSession';
import { SavedPayoutShortcut } from './SavedPayoutShortcut';
import { Button } from '@/components/ui/Button';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { BankPicker } from '@/components/wallet/BankPicker';

import { useWithdrawalDraft } from './WithdrawalDraft';
import { WithdrawalRecipientFields } from './WithdrawalRecipientFields';
import { styles } from './withdrawal.styles';

export default function WithdrawalScreen() {
  const gate = useKycGate('TIER_2');
  const router = useRouter();
  const { status } = useSession();
  const payouts = usePayoutAccounts();
  const defaultPayout = payouts.data?.find((entry) => entry.isDefault);
  const { recipient, confirmedRecipient } = useWithdrawalDraft();

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!gate.allowed) {
    return (
      <Screen>
        <ScreenHeader title="Transfer" />
        <View style={styles.gutter}>
          <KycGate gate={gate} />
        </View>
      </Screen>
    );
  }
  if (payouts.isSuccess && payouts.data.length === 0) {
    return (
      <Screen><ScreenHeader title="Transfer" />
        <View style={styles.gutter}>
          <EmptyState title="Add a payout account" body="Save a bank account in your verified name to withdraw." action={{ label: 'Add bank account', onPress: () => router.push('/settings/payout/add') }} />
        </View>
      </Screen>
    );
  }
  return (
    <Screen>
      <ScreenHeader title="Transfer" />
      <KeyboardScroll
        contentContainerStyle={styles.content}
        footer={
          <Button
            label="Continue"
            size="lg"
            fullWidth
            onPress={() => router.push('/wallet/withdraw/amount')}
            disabled={!confirmedRecipient}
          />
        }
      >
        {defaultPayout && !recipient.accountNumber ? (
          <View style={styles.savedAccount}>
            <SavedPayoutShortcut account={defaultPayout} onPress={() => recipient.selectPayout(defaultPayout)} />
          </View>
        ) : null}
        <WithdrawalRecipientFields recipient={recipient} />
      </KeyboardScroll>
      <BankPicker
        open={recipient.pickerOpen}
        onClose={() => recipient.setPickerOpen(false)}
        banks={recipient.banks.data ?? []}
        selectedCode={recipient.bank?.code ?? null}
        loading={recipient.banks.isLoading}
        error={recipient.banks.error}
        onRetry={() => void recipient.banks.refetch()}
        onSelect={(bank) => recipient.selectBank(bank, true)}
      />
    </Screen>
  );
}
