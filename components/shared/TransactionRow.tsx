import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/Text';
import { Avatar } from '@/components/ui/Avatar';
import { Touchable } from '@/components/ui/Pressable';
import { withAlpha } from '@/components/ui/Badge';
import { fonts, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  STATUS_META,
  transactionDirection,
  transactionGlyph,
  transactionLabel,
} from '@/constants/services';
import type { Transaction } from '@/types/domain';
import { formatTime } from '@/utils/date';
import { formatSigned } from '@/utils/money';

const ACTIVITY_TYPE_LABELS: Record<string, string | undefined> = { DEPOSIT: 'Top up', WITHDRAWAL: 'Transfer' };

export type TransactionRowVariant = 'flat' | 'history';

export interface TransactionRowProps {
  transaction: Transaction;
  onPress: (transaction: Transaction) => void;
  divided?: boolean;
  variant?: TransactionRowVariant;
}

function TransactionRowImpl({ transaction, onPress, divided = false, variant = 'flat' }: TransactionRowProps) {
  const theme = useTheme();
  const history = variant === 'history';

  const direction = transaction.displayDirection ?? transactionDirection(transaction.type);
  const Glyph = transactionGlyph(transaction.type);
  const status = STATUS_META[transaction.status];
  const typeLabel = (history ? ACTIVITY_TYPE_LABELS[transaction.type] : undefined) ?? transactionLabel(transaction.type);
  const time = formatTime(transaction.createdAt);
  const amount = formatSigned(transaction.totalDebit, transaction.currency, direction);
  const showStatus = transaction.status !== 'SUCCESS';
  const creditColor = theme.scheme === 'light' ? '#09695D' : theme.colors.positive;

  const amountTone =
    transaction.status === 'FAILED' || direction === 'neutral'
      ? theme.colors.textMuted
      : direction === 'credit'
        ? creditColor
        : theme.colors.negative;

  const title =
    transaction.beneficiaryName ?? transaction.beneficiary ?? typeLabel;
  const accessibilityLabel = history && title !== typeLabel
    ? `${title}, ${typeLabel}, ${amount}, ${status.label}, ${time}`
    : `${title}, ${amount}, ${status.label}, ${time}`;
  const openTransaction = () => onPress(transaction);
  const primaryText = history ? 'bodyMedium' : 'label';
  const secondaryText = history ? 'captionLg' : 'caption';
  const detail = !history && showStatus ? `${time} · ${status.label}` : time;
  const tailDetail = history && showStatus ? `${typeLabel} · ${status.label}` : typeLabel;

  const content = (
    <>
      {divided ? (
        <View pointerEvents="none" style={[styles.divider, { backgroundColor: theme.colors.border }]} />
      ) : null}
      <Avatar
        size={history ? 40 : 38}
        icon={({ size }) => (
          <Glyph
            size={size}
            strokeWidth={1.5}
            color={direction === 'credit' ? creditColor : theme.colors.textMuted}
          />
        )}
        style={{
          borderRadius: history ? theme.radius.sm : 19,
          backgroundColor:
            direction === 'credit'
              ? withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.14 : 0.1)
              : theme.colors.surfaceAlt,
        }}
      />

      <View style={styles.body}>
        <AppText variant={primaryText} numberOfLines={2}>
          {title}
        </AppText>
        <AppText variant={secondaryText} tone="muted">{detail}</AppText>
      </View>

      <View style={styles.tail}>
        <AppText variant={history ? 'titleXs' : primaryText} numeric style={[styles.amount, { color: amountTone }]}>
          {amount}
        </AppText>
        <AppText variant={secondaryText} tone="muted" style={styles.tailText} numberOfLines={2}>
          {tailDetail}
        </AppText>
      </View>
    </>
  );

  return (
    <Touchable onPress={openTransaction} pressScale={0.985} accessibilityLabel={accessibilityLabel}
      style={history ? styles.history : styles.row}>
      {content}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  history: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 72,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 62,
    paddingVertical: 10,
    gap: 10,
  },
  divider: {
    position: 'absolute',
    top: 0,
    start: 48,
    end: 0,
    height: StyleSheet.hairlineWidth,
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  tail: {
    alignItems: 'flex-end',
    flexShrink: 1,
    maxWidth: '54%',
    gap: 2,
  },
  amount: {
    fontFamily: fonts.semibold,
    textAlign: 'right',
  },
  tailText: {
    textAlign: 'right',
  },
});

export const TransactionRow = memo(TransactionRowImpl);
