import { StyleSheet, View } from 'react-native';
import { ChevronRight, ReceiptText } from 'lucide-react-native';

import { TransactionHistoryItem } from '@/components/shared/TransactionHistoryItem';
import { transactionRows } from '@/components/shared/transactionRows';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Touchable } from '@/components/ui/Pressable';
import { SkeletonRow } from '@/components/ui/Skeleton';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import type { Transaction } from '@/types/domain';

interface HomeTransactionsProps {
  transactions: Transaction[];
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  onAddFunds: () => void;
  onViewAll: () => void;
  onOpen: (transaction: Transaction) => void;
}

export function HomeTransactions({
  transactions, loading, error, onRetry, onAddFunds, onViewAll, onOpen,
}: HomeTransactionsProps) {
  const theme = useTheme();
  const linkColor = theme.scheme === 'light' ? '#09695D' : theme.colors.accent;

  return (
    <View accessibilityLabel="Recent transactions">
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header" style={styles.title}>Recent activity</AppText>
        <Touchable accessibilityLabel="View all transactions" onPress={onViewAll} hitSlop={7} style={styles.viewAll}>
          <AppText variant="captionLg" style={{ color: linkColor }}>View all</AppText>
          <ChevronRight size={14} strokeWidth={1.8} color={linkColor} />
        </Touchable>
      </View>

      {error ? (
        <ErrorState error={error} title="Could not load your transactions" onRetry={onRetry} compact style={styles.state} />
      ) : loading ? (
        <>
          <SkeletonRow flat />
          <SkeletonRow flat />
        </>
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions yet" action={{ label: 'Add money', onPress: onAddFunds }} compact
          icon={({ color, size }) => <ReceiptText size={size} strokeWidth={1.5} color={color} />}
          style={styles.state} />
      ) : (
        transactionRows(transactions).map((row) => (
          <TransactionHistoryItem key={row.key} row={row} onPress={onOpen} />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { flexShrink: 1 },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 6,
    paddingLeft: 12,
  },
  state: { marginHorizontal: 0 },
});
