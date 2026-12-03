import { memo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { ArrowUp } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Divider } from '@/components/ui/Card';
import { useTheme } from '@/hooks/useTheme';
import type { Currency, TierCeilings } from '@/types/domain';
import { formatMinor } from '@/utils/money';

export interface TierLimitsProps {
  limits: TierCeilings;
  currency?: Currency;
  variant?: 'grid' | 'rows';
  compareTo?: TierCeilings | null;
  style?: ViewStyle;
}

const FIELDS: { key: keyof TierCeilings; label: string; hint: string }[] = [
  { key: 'maxPerTransaction', label: 'Per withdrawal', hint: 'The most in one transfer out' },
  { key: 'maxDaily', label: 'Withdrawals a day', hint: 'Resets at midnight Lagos time' },
  { key: 'maxMonthly', label: 'Withdrawals a month', hint: 'Resets on the first' },
  { key: 'maxBalance', label: 'Wallet ceiling', hint: 'Deposits past this are held, not refused' },
];

function readCeiling(limits: TierCeilings, key: keyof TierCeilings): number | null {
  const value = limits[key];
  return typeof value === 'number' ? value : null;
}

function TierLimitsImpl({
  limits,
  currency = 'NGN',
  variant = 'grid',
  compareTo = null,
  style,
}: TierLimitsProps) {
  const theme = useTheme();

  const cells = FIELDS.map((field) => {
    const value = readCeiling(limits, field.key);
    const previous = compareTo ? readCeiling(compareTo, field.key) : null;

    return {
      ...field,
      value: value === null ? 'Unlimited' : formatMinor(value, currency, { compactZeroMinor: true }),
      unlimited: value === null,
      raised: compareTo !== null && (value === null ? previous !== null : previous !== null && value > previous),
    };
  });

  if (variant === 'rows') {
    return (
      <View
        style={[
          styles.table,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.xl,
            borderColor: theme.colors.border,
          },
          style,
        ]}
      >
        {cells.map((cell, index) => (
          <View key={cell.key}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.row}>
              <View style={styles.rowLabel}>
                <AppText variant="label">{cell.label}</AppText>
                <AppText variant="caption" tone="muted">
                  {cell.hint}
                </AppText>
              </View>
              <AppText
                variant="bodyMedium"
                numeric={!cell.unlimited}
                tone={cell.unlimited ? 'accent' : 'default'}
              >
                {cell.value}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={[styles.grid, style]}>
      {cells.map((cell) => (
        <View
          key={cell.key}
          style={[
            styles.cell,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg },
          ]}
        >
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {cell.label}
          </AppText>
          <View style={styles.cellValue}>
            <AppText
              variant="bodyMedium"
              numeric={!cell.unlimited}
              tone={cell.unlimited ? 'accent' : 'default'}
              numberOfLines={1}
              style={styles.cellAmount}
            >
              {cell.value}
            </AppText>
            {cell.raised ? (
              <ArrowUp size={12} strokeWidth={2.4} color={theme.colors.accent} />
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cell: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: 3,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  cellValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cellAmount: {
    flexShrink: 1,
  },
  table: {
    paddingHorizontal: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 14,
  },
  rowLabel: {
    flexShrink: 1,
    gap: 2,
  },
});

export const TierLimits = memo(TierLimitsImpl);
