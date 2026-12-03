import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Card';
import { Sheet } from '@/components/ui/Sheet';
import { useTheme } from '@/hooks/useTheme';
import type { Money } from '@/types/domain';
import { formatCountdown } from '@/utils/date';
import { formatMoney } from '@/utils/money';

export interface ConfirmLine {
  label: string;
  value: string;
  muted?: boolean;
  emphasis?: boolean;
}

export interface ConfirmSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  total?: Money;
  totalLabel?: string;
  lines: ConfirmLine[];
  expiresIn?: number | null;
  onConfirm: () => void;
  onRequote?: () => void;
  confirmLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  note?: string;
  children?: ReactNode;
}

export function ConfirmSheet({
  open,
  onClose,
  title,
  total,
  totalLabel = 'You pay',
  lines,
  expiresIn = null,
  onConfirm,
  onRequote,
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  disabled = false,
  loading = false,
  note,
  children,
}: ConfirmSheetProps) {
  const theme = useTheme();
  const expired = expiresIn !== null && expiresIn <= 0;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      dismissible={!loading}
      footer={
        <View style={styles.footer}>
          {expired && onRequote ? (
            <Button label="Refresh price" fullWidth size="lg" onPress={onRequote} />
          ) : (
            <Button
              label={confirmLabel}
              fullWidth
              size="lg"
              variant={confirmVariant}
              onPress={onConfirm}
              disabled={disabled || expired}
              loading={loading}
            />
          )}
        </View>
      }
    >
      {total ? (
        <View style={styles.totalBlock}>
          <AppText variant="label" tone="muted">
            {totalLabel}
          </AppText>
          <AppText variant="displayLg" numeric style={styles.total}>
            {formatMoney(total)}
          </AppText>
        </View>
      ) : null}

      <View
        style={[
          styles.lines,
          { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg },
        ]}
      >
        {lines.map((line, index) => (
          <View key={`${line.label}-${index}`}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.line}>
              <AppText variant={line.emphasis ? 'bodyMedium' : 'label'} tone="muted">
                {line.label}
              </AppText>
              <AppText
                variant={line.emphasis ? 'bodyMedium' : 'label'}
                tone={line.muted ? 'muted' : 'default'}
                numeric
                style={styles.lineValue}
                numberOfLines={2}
              >
                {line.value}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      {children}

      {expiresIn !== null ? (
        <View style={styles.expiryRow}>
          <View
            style={[
              styles.expiryDot,
              { backgroundColor: expired ? theme.colors.danger : theme.colors.warning },
            ]}
          />
          <AppText variant="captionLg" tone={expired ? 'danger' : 'muted'} numeric>
            {expired
              ? 'This price has expired. Get a fresh one.'
              : `This price holds for ${formatCountdown(expiresIn)}.`}
          </AppText>
        </View>
      ) : null}

      {note ? (
        <AppText variant="captionLg" tone="muted" style={styles.note}>
          {note}
        </AppText>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  totalBlock: {
    marginBottom: 20,
  },
  total: {
    marginTop: 4,
  },
  lines: {
    paddingHorizontal: 16,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 14,
  },
  lineValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  expiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  expiryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  note: {
    marginTop: 14,
    lineHeight: 18,
  },
  footer: {
    gap: 10,
  },
});
