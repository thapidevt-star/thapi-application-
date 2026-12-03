import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import type { EscrowDeal } from '@/types/domain/escrow';
import { OrderTimeline } from './OrderTimeline';

export function OrderHistory({ deal }: { deal: EscrowDeal }) {
  return (
    <View style={styles.history}>
      <View style={styles.section}>
        <AppText variant="titleXs" accessibilityRole="header">Deal terms</AppText>
        <AppText variant="body">{deal.description?.trim() || 'No terms were added to this Deal.'}</AppText>
      </View>
      {deal.deliveryNote || deal.deliveryFile ? (
        <View style={styles.section}>
          <AppText variant="titleXs" accessibilityRole="header">Delivery evidence</AppText>
          {deal.deliveryNote ? <AppText variant="body">{deal.deliveryNote}</AppText> : null}
          {deal.deliveryFile ? <AppText variant="captionLg" tone="muted">{deal.deliveryFile}</AppText> : null}
        </View>
      ) : null}
      <OrderTimeline events={deal.events} />
    </View>
  );
}

const styles = StyleSheet.create({
  history: { gap: spacing.xl, paddingTop: spacing.sm, paddingHorizontal: spacing.xs },
  section: { gap: spacing.sm },
});
