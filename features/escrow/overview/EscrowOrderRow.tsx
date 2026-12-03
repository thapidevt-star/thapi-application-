import { StyleSheet, View } from 'react-native';
import { ChevronRight, Package, BriefcaseBusiness } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import type { EscrowDeal } from '@/types/domain/escrow';
import { formatMinor } from '@/utils/money';
import { DEAL_STATUS, dealDate } from '../escrowPresentation';
import { layout } from '../escrowLayout';

export function EscrowOrderRow({ deal, onPress }: { deal: EscrowDeal; onPress: () => void }) {
  const theme = useTheme();
  const status = DEAL_STATUS[deal.status];
  const Glyph = deal.kind === 'product' ? Package : BriefcaseBusiness;
  const role = deal.role === 'buyer' ? 'Buying' : 'Selling';
  return (
    <Card
      padding={14}
      radius={theme.radius.lg}
      onPress={onPress}
      accessibilityLabel={deal.title + ', ' + status.label}
    >
      <View style={styles.body}>
        <View style={layout.row}>
          <View style={[styles.glyph, { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surfaceAlt }]}>
            <Glyph size={18} color={theme.colors.textMuted} strokeWidth={1.6} />
          </View>
          <View style={layout.fill}>
            <AppText variant="label" numberOfLines={1}>{deal.title}</AppText>
            <AppText variant="captionLg" tone="muted" numberOfLines={1}>
              {role} · {deal.counterparty}
            </AppText>
          </View>
          <ChevronRight size={16} strokeWidth={1.5} color={theme.colors.textMuted} />
        </View>
        <View style={layout.spread}>
          <Badge label={status.label} tone={status.tone} dot />
          <AppText variant="label" numeric>{formatMinor(deal.amount, 'NGN')}</AppText>
        </View>
      </View>
      {deal.status === 'funded' || deal.status === 'in_progress' ? (
        <AppText variant="captionLg" tone="muted" style={styles.deadline}>
          Due {dealDate(deal.deadline)}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { gap: 13 },
  glyph: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  deadline: { marginTop: 8 },
});
