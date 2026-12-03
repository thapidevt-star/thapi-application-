import { StyleSheet, View } from 'react-native';
import { Copy } from 'lucide-react-native';

import { Button, type ButtonProps } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { EscrowDeal } from '@/types/domain/escrow';
import { canReportDeal } from '@/utils/deals';
import { layout } from '../escrowLayout';
import { dealChatHref } from '../escrowPresentation';
import { OrderDisputeLink } from './OrderDisputeLink';
import type { useDealDetail } from './useDealDetail';

type Model = ReturnType<typeof useDealDetail>;

function primaryAction(deal: EscrowDeal, { action, setPrompt }: Model): ButtonProps | undefined {
  const buyer = deal.role === 'buyer';
  const checkDelivery: ButtonProps = {
    label: 'Check delivery',
    accessibilityLabel: 'Check delivery status',
    variant: 'surface',
    onPress: () => action.mutate({ type: 'check_delivery' }),
    loading: action.isPending,
  };

  switch (deal.status) {
    case 'invited':
    case 'awaiting_confirmation':
      return { label: 'Confirm terms', onPress: () => action.mutate({ type: 'confirm' }), loading: action.isPending };
    case 'awaiting_funding':
      return buyer ? { label: escrowCopy.fundAction, onPress: () => setPrompt('fund') } : {
        label: 'Check funding', accessibilityLabel: 'Check funding status', variant: 'surface',
        onPress: () => action.mutate({ type: 'check_funding' }), loading: action.isPending,
      };
    case 'funded':
      return buyer ? checkDelivery : { label: 'Start fulfilment', onPress: () => action.mutate({ type: 'start' }), loading: action.isPending };
    case 'in_progress':
      return buyer ? checkDelivery : {
        label: 'Submit delivery', accessibilityLabel: 'Submit delivery evidence', onPress: () => setPrompt('deliver'),
      };
    case 'delivered':
      return buyer ? {
        label: 'Release funds', accessibilityLabel: 'Accept and release funds', onPress: () => setPrompt('release'),
      } : {
        label: 'Check payout', accessibilityLabel: 'Check settlement status',
        onPress: () => action.mutate({ type: 'check_settlement' }), loading: action.isPending,
      };
  }
}

export function OrderActions({ deal, model, verified }: { deal: EscrowDeal; model: Model; verified: boolean }) {
  const theme = useTheme();
  const { status, caseId } = deal;
  const { router, setPrompt, copyInvitation } = model;
  const waiting = ['invited', 'awaiting_confirmation', 'awaiting_funding'].includes(status);
  const canReport = canReportDeal(status);

  if (!verified && (waiting || canReport)) {
    return (
      <Card padding={16}>
        <View style={layout.section}>
          <AppText variant="bodyMedium">Complete verification</AppText>
          <AppText variant="captionLg" tone="muted">Verify your identity to take action on this deal.</AppText>
          <Button label="Open verification" onPress={() => router.push('/kyc')} />
        </View>
      </Card>
    );
  }

  const main = primaryAction(deal, model);
  if (!main && !caseId) return null;

  const primaryColor = theme.scheme === 'dark' ? theme.colors.accentDeep : theme.hero.walletBg;

  return (
    <View style={layout.actions}>
      {main ? (
        <View style={styles.row}>
          <Button {...main} size="sm" style={[styles.action, !main.variant && { backgroundColor: primaryColor, borderColor: primaryColor }]} />
          {waiting ? (
            <Button label="Copy code" accessibilityLabel="Copy invitation code" variant="surface" size="sm" style={styles.action}
              onPress={() => void copyInvitation()} icon={({ color, size }) => <Copy size={size} color={color} strokeWidth={1.6} />} />
          ) : null}
          {canReport ? (
            <Button label="Report issue" accessibilityLabel="Report an issue" variant="ghost" size="sm" style={styles.action} onPress={() => setPrompt('report')} />
          ) : null}
        </View>
      ) : null}
      {caseId ? (
        <OrderDisputeLink active={status === 'disputed'} onPress={() => router.push(dealChatHref(deal.id))} />
      ) : null}
      {waiting ? (
        <Button label={escrowCopy.cancelAction} variant="plain" size="sm" contentColor={theme.colors.textMuted}
          style={styles.cancel} onPress={() => setPrompt('cancel')} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1, minWidth: 0, height: 48, paddingHorizontal: spacing.sm },
  cancel: { alignSelf: 'center', minHeight: 48 },
});
