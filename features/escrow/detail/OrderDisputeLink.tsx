import { ChevronRight, LockKeyhole, MessageSquareText } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { withAlpha } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { orderDetailBorderWidth } from './orderDetailBorders';

export function OrderDisputeLink({ active, onPress }: { active: boolean; onPress: () => void }) {
  const { scheme, colors, radius } = useTheme();
  const accent = scheme === 'dark' ? colors.accent : colors.accentDeep;
  const supportingText = scheme === 'light' ? { color: withAlpha(colors.text, 0.64) } : undefined;
  const Glyph = active ? LockKeyhole : MessageSquareText;

  return (
    <Card padding={spacing.md} radius={radius.md} onPress={onPress} accessibilityLabel="View dispute"
      accessibilityHint={active ? 'Opens the dispute conversation. Funds are on hold.' : 'Opens the dispute conversation.'}
      style={{ ...styles.row, backgroundColor: withAlpha(accent, 0.08), borderColor: withAlpha(accent, 0.16) }}>
      <View style={[styles.icon, { backgroundColor: withAlpha(accent, 0.12) }]}>
        <Glyph size={18} strokeWidth={1.7} color={accent} />
      </View>
      <View style={styles.copy}>
        <AppText variant="bodyMedium">View dispute</AppText>
        {active ? <AppText variant="captionLg" tone="muted" style={supportingText}>Funds on hold</AppText> : null}
      </View>
      <ChevronRight size={18} strokeWidth={1.7} color={accent} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 60, borderWidth: orderDetailBorderWidth },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 2 },
});
