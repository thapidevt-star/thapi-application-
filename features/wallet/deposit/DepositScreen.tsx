import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Building2 } from 'lucide-react-native';

import { KycGate } from '@/components/shared/KycGate';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { useSession } from '@/hooks/useSession';
import { DepositAccountDetails } from './DepositAccountDetails';
import { styles } from './Deposit.styles';
import { useDeposit } from './useDeposit';

export default function DepositScreen() {
  const { status } = useSession();
  const router = useRouter();
  const { gate, account, issue, copyNumber, shareDetails, pendingAllocation, notIssued, readyAccount } = useDeposit();

  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;

  let content: ReactNode;
  if (status === 'loading' || account.isLoading) {
    content = (
      <View style={styles.accountDetails}>
        <Skeleton width="76%" height={20} />
        <Skeleton height={176} />
        <Skeleton height={48} />
      </View>
    );
  } else if (!gate.allowed) {
    content = <KycGate gate={gate} />;
  } else if (account.isError) {
    content = <ErrorState error={account.error} onRetry={() => void account.refetch()} title="Could not load your account" />;
  } else if (readyAccount) {
    content = (
      <DepositAccountDetails account={readyAccount} onCopy={() => void copyNumber()} onShare={() => void shareDetails()} />
    );
  } else if (pendingAllocation) {
    content = (
      <EmptyState title="Preparing your account" body="Your transfer details will appear here once the account is ready." />
    );
  } else if (notIssued) {
    content = (
      <EmptyState title="Get your account number" body="Create a wallet account in your name to receive transfers."
        icon={({ color, size }) => <Building2 size={size} strokeWidth={1.5} color={color} />}
        action={{ label: 'Create account number', onPress: () => issue.mutate(), loading: issue.isPending }} />
    );
  } else {
    content = (
      <EmptyState title="Account unavailable" body="This account can’t receive transfers."
        action={{ label: 'Contact support', onPress: () => router.push('/settings/support') }} />
    );
  }

  return (
    <Screen maxContentWidth={520}>
      <ScreenHeader title="Top up" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {content}
      </ScrollView>
    </Screen>
  );
}
