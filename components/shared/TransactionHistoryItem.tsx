import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { GUTTER } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Transaction } from '@/types/domain';
import { TransactionRow, type TransactionRowVariant } from './TransactionRow';
import type { TransactionHistoryRow } from './transactionRows';

export function TransactionHistoryItem({ row, onPress, variant }: {
  row: TransactionHistoryRow;
  onPress: (transaction: Transaction) => void;
  variant?: TransactionRowVariant;
}) {
  const theme = useTheme();
  const history = variant === 'history';

  if (row.kind === 'header') {
    if (history) {
      return (
        <View style={styles.groupHeading}>
          <AppText variant="captionLg" tone="muted" uppercase accessibilityRole="header">{row.label}</AppText>
        </View>
      );
    }

    return (
      <AppText variant="caption" tone="muted" accessibilityRole="header" uppercase style={styles.date}>
        {row.label}
      </AppText>
    );
  }

  if (history) {
    return (
      <Card padding="none" radius={theme.radius.md} style={styles.transactionCard}>
        <TransactionRow transaction={row.transaction} onPress={onPress} variant={variant} />
      </Card>
    );
  }

  return <TransactionRow transaction={row.transaction} divided={row.divided} onPress={onPress} variant={variant} />;
}

const styles = StyleSheet.create({
  groupHeading: {
    marginHorizontal: GUTTER,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  transactionCard: { marginHorizontal: GUTTER, marginBottom: spacing.sm },
  date: {
    paddingTop: 12,
    paddingBottom: 4,
  },
});
