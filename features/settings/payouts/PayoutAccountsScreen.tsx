import { ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Landmark, Plus } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { GUTTER, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { AppText } from '@/components/ui/Text';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { mockPayouts } from '@/lib/mock/accountSetup';
import { PAYOUTS_KEY, usePayoutAccounts } from './usePayoutAccounts';

export default function PayoutAccountsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { status, atLeastTier } = useSession();
  const list = usePayoutAccounts();
  const queryClient = useQueryClient();
  const setDefault = useMutation({
    mutationFn: mockPayouts.makeDefault,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: PAYOUTS_KEY }),
  });
  const accounts = list.data ?? [];
  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;

  const openAdd = () => router.push(atLeastTier('TIER_2') ? '/settings/payout/add' : '/kyc');

  return (
    <Screen>
      <ScreenHeader title="Payout accounts" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="body" tone="muted">Choose the bank account you want to use for withdrawals.</AppText>
        {list.isLoading ? <Skeleton height={102} /> : null}
        {list.isError ? <ErrorState title="Could not load your accounts" error={list.error} onRetry={() => void list.refetch()} /> : null}
        {list.isSuccess && accounts.length === 0 ? (
          <EmptyState title="No payout accounts" body="Add a bank account in your verified name." compact />
        ) : null}
        {accounts.map((account) => (
          <Card key={account.id} padding={16}>
            <View style={styles.row}>
              <View style={[styles.icon, { borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt }]}>
                <Landmark size={18} color={theme.colors.accent} strokeWidth={1.6} />
              </View>
              <View style={styles.details}>
                <AppText variant="bodyMedium">{account.bankName}</AppText>
                <AppText variant="captionLg" numeric tone="muted">•••• {account.accountNumber.slice(-4)} · {account.accountName}</AppText>
              </View>
              {account.isDefault ? <Badge label="Default" tone="accent" /> : null}
            </View>
            {!account.isDefault ? (
              <Button label="Set as default" variant="plain" size="sm" onPress={() => setDefault.mutate(account.id)}
                loading={setDefault.isPending && setDefault.variables === account.id} />
            ) : null}
          </Card>
        ))}
        <Button label={atLeastTier('TIER_2') ? 'Add a bank account' : 'Verify your identity'}
          onPress={openAdd} disabled={accounts.length >= 5} icon={({ color, size }) => <Plus size={size} color={color} />} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 40, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  details: { flex: 1, minWidth: 0, gap: 4 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
