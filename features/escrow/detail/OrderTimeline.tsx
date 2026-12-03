import { StyleSheet, View } from 'react-native';

import { withAlpha } from '@/components/ui/Badge';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { DealEvent } from '@/types/domain/escrow';
import { dealDate } from '../escrowPresentation';
import { orderDetailBorder, orderDetailBorderWidth } from './orderDetailBorders';

const timelineCopy = new Map([
  ['The principal is secured in escrow.', escrowCopy.fundsSecured],
  ['The principal is held in the escrow vault.', escrowCopy.fundsSecured],
  ['The funds stay in the vault while the issue is reviewed.', escrowCopy.fundsUnderReview],
  ['The order timeline is visible to both parties.', ''],
]);

export function OrderTimeline({ events }: { events: readonly DealEvent[] }) {
  const { scheme, colors } = useTheme();
  const accent = scheme === 'dark' ? colors.accent : colors.accentDeep;
  const railColor = orderDetailBorder[scheme];
  const supportingText = scheme === 'light' ? { color: withAlpha(colors.text, 0.64) } : undefined;

  return (
    <View style={[styles.section, { borderColor: railColor }]}>
      <AppText variant="titleXs" accessibilityRole="header">Timeline</AppText>
      {events.length === 0 ? <AppText variant="body" tone="muted" style={supportingText}>Deal updates will appear here.</AppText> : null}
      <View>
        {events.map((event, index) => {
          const last = index === events.length - 1;
          const detail = timelineCopy.get(event.detail) ?? event.detail;

          return (
            <View key={event.id} style={[styles.event, !last && styles.eventGap]}>
              <View style={styles.rail}>
                {!last ? <View style={[styles.line, { backgroundColor: railColor }]} /> : null}
                <View style={[styles.dot, { backgroundColor: index === 0 ? accent : colors.bg, borderColor: index === 0 ? accent : railColor }]} />
              </View>
              <View style={styles.eventHeading}>
                <AppText variant="bodyMedium" style={styles.eventTitle}>{event.title}</AppText>
                <AppText variant="captionLg" tone="muted" style={supportingText}>{dealDate(event.at)}</AppText>
              </View>
              {detail ? <AppText variant="labelRegular" tone="muted" style={supportingText}>{detail}</AppText> : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderTopWidth: orderDetailBorderWidth, paddingTop: spacing.lg, gap: spacing.md },
  event: { paddingLeft: spacing['2xl'], gap: spacing.xs },
  eventGap: { paddingBottom: spacing.lg },
  eventHeading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md },
  eventTitle: { flex: 1, minWidth: 0 },
  rail: { position: 'absolute', top: spacing.sm, bottom: -spacing.sm, left: 0, width: spacing.md, alignItems: 'center' },
  line: { position: 'absolute', top: 0, bottom: 0, width: orderDetailBorderWidth },
  dot: { width: spacing.sm, height: spacing.sm, borderRadius: spacing.xs, borderWidth: 1 },
});
