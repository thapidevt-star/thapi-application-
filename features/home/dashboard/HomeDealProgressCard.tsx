import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Badge, withAlpha } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { DEAL_STATUS } from '@/features/escrow/escrowPresentation';
import { useTheme } from '@/hooks/useTheme';
import { inProgressMilestones } from './homeDealProgress';

interface HomeDealProgressCardProps {
  title: string;
  onPress: () => void;
}

export function HomeDealProgressCard({ title, onPress }: HomeDealProgressCardProps) {
  const theme = useTheme();
  const { accent, accentDeep, border, surfaceAlt, textMuted } = theme.colors;
  const highlight = theme.scheme === 'dark' ? accent : accentDeep;
  const { completed, total } = inProgressMilestones;
  const status = DEAL_STATUS.in_progress.label;
  const milestones = `${completed} of ${total} milestones`;

  return (
    <Card
      padding={spacing.lg}
      radius={theme.radius.lg}
      style={styles.card}
      accessibilityLabel={`Current deal, ${title}, ${status}, ${milestones} complete, delivery next`}
      onPress={onPress}
    >
      <LinearGradient
        colors={[withAlpha(highlight, 0), withAlpha(highlight, 0.07)]}
        start={{ x: 0.25, y: 1 }}
        end={{ x: 1, y: 0 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.heading}>
        <ShieldCheck size={17} strokeWidth={1.7} color={highlight} />
        <AppText variant="label" tone="muted" style={styles.headingLabel}>Current deal</AppText>
        <View style={[styles.chevron, { backgroundColor: surfaceAlt }]}>
          <ChevronRight size={14} strokeWidth={1.8} color={textMuted} />
        </View>
      </View>
      <View style={styles.deal}>
        <AppText variant="titleXs" numberOfLines={2} style={styles.title}>{title}</AppText>
        <Badge label={status} />
      </View>
      <View style={styles.progress}>
        <View style={[styles.track, { backgroundColor: border }]}>
          <View style={[styles.fill, { backgroundColor: highlight, width: `${(completed / total) * 100}%` }]} />
        </View>
        <View style={styles.progressLabels}>
          <AppText variant="captionLg" tone="muted">{milestones}</AppText>
          <AppText variant="captionLg">Delivery next</AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, overflow: 'hidden' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headingLabel: { flex: 1 },
  chevron: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  deal: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1, minWidth: 0 },
  progress: { gap: spacing.sm, marginTop: spacing.xs },
  track: { height: 7, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: spacing.sm },
});
