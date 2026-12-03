import { receiptLines } from './receiptLines';
import { ReceiptLineItems } from './ReceiptLineItems';
import { forwardRef, useCallback } from 'react';
import { View, type ViewInstance } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { haptics } from '@/lib/haptics';
import { AlertTriangle, Check, Clock, Copy, RotateCcw, X } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { PinDeliverable } from '@/components/bills/PinDeliverable';
import { Touchable } from '@/components/ui/Pressable';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import { STATUS_META } from '@/constants/services';
import type { Deliverable, Transaction } from '@/types/domain';
import { formatMinor } from '@/utils/money';
import { useToast } from '@/store/ui';
import { styles } from './ReceiptView.styles';

export interface ReceiptViewProps {
  transaction: Transaction;
  pollingGaveUp?: boolean;
  token?: string | null;
  deliverable?: Deliverable | null;
}

function awaitingPins(transaction: Transaction): boolean {
  return (
    transaction.type.toUpperCase().includes('EDUCATION') &&
    !transaction.deliverable &&
    transaction.status !== 'FAILED' &&
    transaction.status !== 'REVERSED'
  );
}

export const ReceiptView = forwardRef<ViewInstance, ReceiptViewProps>(function ReceiptView(
  { transaction, pollingGaveUp = false, token, deliverable: fetchedDeliverable = null },
  ref
) {
  const theme = useTheme();
  const toast = useToast();

  const status = STATUS_META[transaction.status];
  const tone =
    status.tone === 'accent'
      ? theme.colors.accent
      : status.tone === 'danger'
        ? theme.colors.danger
        : status.tone === 'warning'
          ? theme.colors.warning
          : theme.colors.textMuted;

  const Glyph =
    transaction.status === 'SUCCESS'
      ? Check
      : transaction.status === 'FAILED'
        ? X
        : transaction.status === 'REVERSED'
          ? RotateCcw
          : transaction.status === 'REQUIRES_MANUAL_REVIEW'
            ? AlertTriangle
            : Clock;

  const copy = useCallback(
    async (value: string, label: string) => {
      await Clipboard.setStringAsync(value);
      haptics.success();
      toast.show({ tone: 'success', message: `${label} copied.` });
    },
    [toast]
  );

  const currency = transaction.currency;
  const deliverable = transaction.deliverable ?? fetchedDeliverable;
  const quantity = transaction.quantity ?? 1;

  const rows = receiptLines(transaction, quantity);

  return (
    <View ref={ref} collapsable={false} style={{ backgroundColor: theme.colors.bg }}>
      <View style={styles.statusBlock}>
        <View
          style={[
            styles.statusGlyph,
            { backgroundColor: withAlpha(tone, theme.scheme === 'dark' ? 0.16 : 0.12) },
          ]}
        >
          <Glyph size={28} strokeWidth={1.5} color={tone} />
        </View>

        <AppText variant="displayLg" numeric style={styles.amount}>
          {formatMinor(transaction.totalDebit, currency)}
        </AppText>

        <AppText variant="bodyMedium" style={{ color: tone }}>
          {status.label}
        </AppText>

        <AppText variant="body" tone="muted" center style={styles.statusBody}>
          {transaction.status === 'FAILED' && transaction.failureReason
            ? transaction.failureReason
            : pollingGaveUp
              ? 'Still with the provider. We will keep checking and this will update on its own — there is nothing more for you to do.'
              : status.body}
        </AppText>
      </View>

      {deliverable ? (
        <PinDeliverable deliverable={deliverable} title={quantity > 1 ? 'Your PINs' : 'Your PIN'} />
      ) : awaitingPins(transaction) ? (
        <View
          style={[
            styles.pending,
            {
              backgroundColor: withAlpha(theme.colors.warning, theme.scheme === 'dark' ? 0.14 : 0.11),
              borderRadius: theme.radius.xl,
            },
          ]}
        >
          <Clock size={16} strokeWidth={1.7} color={theme.colors.warning} />
          <AppText variant="captionLg" tone="muted" style={styles.pendingText}>
            The PIN{quantity > 1 ? 's' : ''} will appear here the moment the board releases
            {quantity > 1 ? ' them' : ' it'}. You can leave this screen — we will notify you, and
            this receipt keeps {quantity > 1 ? 'them' : 'it'} for good.
          </AppText>
        </View>
      ) : null}

      {token && !deliverable ? (

        <Touchable
          onPress={() => void copy(token, 'Token')}
          pressScale={0.98}
          accessibilityLabel={`Copy the meter token ${token}`}
          style={[
            styles.tokenCard,
            {
              backgroundColor: withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.12 : 0.1),
              borderRadius: theme.radius.lg,
              borderColor: theme.colors.accent,
            },
          ]}
        >
          <View style={styles.tokenBody}>
            <AppText variant="caption" tone="muted" uppercase>
              Meter token
            </AppText>
            <AppText variant="titleLg" numeric selectable>
              {token}
            </AppText>
            <AppText variant="caption" tone="muted">
              Type this into your meter. Copy it now — we cannot show it again.
            </AppText>
          </View>
          <Copy size={20} strokeWidth={1.5} color={theme.colors.accent} />
        </Touchable>
      ) : null}

      <ReceiptLineItems copy={copy} rows={rows} theme={theme} />
    </View>
  );
});
