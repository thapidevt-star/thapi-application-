import { WalletBalanceSummary } from './WalletBalanceSummary';
import { useMemo } from 'react';
import { View } from 'react-native';
import { ArrowDownToLine, ArrowUpRight, ChevronRight, Gauge, Lock } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Chip';
import { withAlpha } from '@/components/ui/Badge';
import { Screen, TAB_BAR_CLEARANCE } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { TransactionHistory } from '@/components/wallet/TransactionHistory';
import type { TransactionQuery } from '@/types/domain';
import { formatMoney } from '@/utils/money';
import type { Filter } from './WalletOverview.shared';
import { styles } from './WalletOverview.styles';
import { useWalletOverview } from './useWalletOverview';

const FILTERS = [
  { value: 'all' as const, label: 'All' },
  { value: 'in' as const, label: 'In' },
  { value: 'out' as const, label: 'Out' },
  { value: 'pending' as const, label: 'Pending' },
];

function toQuery(filter: Filter): Omit<TransactionQuery, 'cursor'> {
  switch (filter) {
    case 'in':
      return { type: 'DEPOSIT' };
    case 'out':
      return { type: 'WITHDRAWAL' };
    case 'pending':
      return { status: 'PENDING_PROVIDER' };
    default:
      return {};
  }
}

export default function WalletOverviewScreen() {
  const {
    theme,
    router,
    wallet,
    filter,
    setFilter,
    lockedExplanation,
  } = useWalletOverview();

  const header = useMemo(
    () => (
      <View style={styles.header}>
        <AppText variant="titleLg" style={styles.title}>
          Wallet
        </AppText>

        <WalletBalanceSummary theme={theme} wallet={wallet} />

        {wallet.hasLocked ? (
          <Touchable
            onPress={() => router.push('/kyc')}
            pressScale={0.99}
            accessibilityLabel={`${formatMoney(wallet.locked)} locked. Open verification to unlock it`}
            style={[
              styles.locked,
              {
                backgroundColor: withAlpha(
                  theme.colors.warning,
                  theme.scheme === 'dark' ? 0.12 : 0.1
                ),
                borderRadius: theme.radius.xl,
                borderColor: withAlpha(theme.colors.warning, 0.3),
              },
            ]}
          >
            <Lock size={18} strokeWidth={1.6} color={theme.colors.warning} />
            <View style={styles.lockedBody}>
              <AppText variant="bodyMedium" numeric>
                {formatMoney(wallet.locked)} locked
              </AppText>
              <AppText variant="captionLg" tone="muted">
                {lockedExplanation}
              </AppText>
            </View>
            <ChevronRight size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
          </Touchable>
        ) : null}

        <View style={styles.actions}>
          <Button
            label="Fund"
            variant="surface"
            onPress={() => router.push('/wallet/deposit')}
            icon={({ color, size }) => (
              <ArrowDownToLine size={size} strokeWidth={1.5} color={color} />
            )}
            style={styles.action}
          />
          <Button
            label="Send"
            onPress={() => router.push('/wallet/withdraw')}
            icon={({ color, size }) => <ArrowUpRight size={size} strokeWidth={1.5} color={color} />}
            style={styles.action}
          />
          <Button
            label="Limits"
            variant="ghost"
            onPress={() => router.push('/wallet/limits')}
            icon={({ color, size }) => <Gauge size={size} strokeWidth={1.5} color={color} />}
            style={styles.action}
          />
        </View>

        <View style={styles.filters}>
          <Segmented
            options={FILTERS}
            value={filter}
            onChange={setFilter}
            accessibilityLabel="Filter transactions"
          />
        </View>
      </View>
    ),
    [filter, lockedExplanation, router, setFilter, theme, wallet]
  );

  return (
    <Screen>
      <TransactionHistory
        key={filter}
        filters={toQuery(filter)}
        header={header}
        bottomInset={TAB_BAR_CLEARANCE + 24}
        emptyTitle={filter === 'all' ? 'No transactions yet' : 'Nothing in this filter'}
        emptyBody={
          filter === 'all'
            ? 'Add money or buy airtime, and it will show up here.'
            : 'Try another filter, or clear it to see everything.'
        }
        emptyAction={
          filter === 'all'
            ? { label: 'Add money', onPress: () => router.push('/wallet/deposit') }
            : undefined
        }
      />
    </Screen>
  );
}
