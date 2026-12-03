import { StyleSheet, View } from 'react-native';
import { CalendarDays, LockKeyhole } from 'lucide-react-native';

import { Badge, withAlpha } from '@/components/ui/Badge';
import { Card, Divider } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { EscrowDeal } from '@/types/domain/escrow';
import { formatMinor } from '@/utils/money';
import { dealPricing } from '@/lib/mock/escrowPricing';
import { DEAL_STATUS, dealDate } from '../escrowPresentation';
import { orderDetailBorder, orderDetailBorderWidth } from './orderDetailBorders';

export function OrderSummary({ deal }: { deal: EscrowDeal }) {
  const { scheme, radius, colors } = useTheme();
  const status = DEAL_STATUS[deal.status];
  const price = dealPricing(deal.amount);
  const held = ['funded', 'in_progress', 'delivered', 'disputed'].includes(deal.status);
  const showProtection = held && !(deal.status === 'disputed' && deal.caseId);
  const buyer = deal.role === 'buyer';
  const accent = scheme === 'dark' ? colors.accent : colors.accentDeep;
  const statusColors = {
    neutral: colors.textMuted,
    muted: colors.textMuted,
    accent,
    warning: colors.warning,
    danger: colors.danger,
  };
  const statusColor = statusColors[status.tone];
  const borderColor = orderDetailBorder[scheme];

  return (
    <Card padding={spacing.lg} radius={radius.lg} style={{ ...styles.summary, borderColor }}>
      <View style={styles.top}>
        <AppText variant="captionLg" tone="muted" style={styles.reference} numberOfLines={1}>{deal.reference}</AppText>
        <Badge label={status.label} style={{ backgroundColor: withAlpha(statusColor, 0.11) }}
          icon={() => <View style={[styles.dot, { backgroundColor: statusColor }]} />} />
      </View>
      <View style={styles.heading}>
        <AppText variant="titleLg" accessibilityRole="header">{deal.title}</AppText>
        <AppText variant="labelRegular" tone="muted">
          {buyer ? 'Buying from ' : 'Selling to '}{deal.counterparty}
        </AppText>
      </View>
      <Divider style={{ height: orderDetailBorderWidth, backgroundColor: borderColor }} />
      <View style={styles.pricing}>
        <View style={styles.amount}>
          <AppText variant="captionLg" tone="muted">Agreed price</AppText>
          <AppText variant="titleXs" numeric>{formatMinor(deal.amount, 'NGN')}</AppText>
        </View>
        <View style={[styles.amount, styles.total]}>
          <AppText variant="captionLg" tone="muted" style={styles.numericText}>{buyer ? 'Buyer total' : 'Seller receives'}</AppText>
          <AppText variant="titleXs" numeric style={styles.numericText}>
            {formatMinor(buyer ? price.buyerTotal : price.sellerNet, 'NGN')}
          </AppText>
        </View>
      </View>
      <View style={[styles.footer, { borderTopColor: borderColor }]}>
        <View style={styles.meta}>
          <CalendarDays size={16} strokeWidth={1.7} color={colors.textMuted} />
          <AppText variant="captionLg" tone="muted">Delivery due {dealDate(deal.deadline)}</AppText>
        </View>
        {showProtection ? (
          <View style={styles.meta}>
            <LockKeyhole size={16} strokeWidth={1.7} color={accent} />
            <AppText variant="captionLg" tone="muted">{escrowCopy.protectedFunds}</AppText>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  summary: { gap: spacing.md, borderWidth: orderDetailBorderWidth },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  reference: { flex: 1, minWidth: 0 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  heading: { gap: spacing.xs },
  pricing: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  amount: { flex: 1, minWidth: 0, gap: spacing.xs },
  total: { alignItems: 'flex-end' },
  numericText: { textAlign: 'right' },
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm,
    borderTopWidth: orderDetailBorderWidth, paddingTop: spacing.md,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
