import { ChevronRight, EllipsisVertical, LockKeyhole, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { withAlpha } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Touchable } from '@/components/ui/Pressable';
import { GUTTER, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CASE_STAGE, DEAL_STATUS } from '../escrowPresentation';
import { chatDeadline } from './dealChatPresentation';
import type { DealConversationData } from './useDealChat';

interface DealChatHeaderProps {
  data: DealConversationData;
  participant: string;
  participantRole: string;
  messagingAs?: string;
  specialist: boolean;
  onOptions?: () => void;
  onCase?: () => void;
  onBack: () => void;
}

export function DealChatHeader({ data, participant, participantRole, messagingAs, specialist, onOptions, onCase, onBack }: DealChatHeaderProps) {
  const theme = useTheme();
  const { accent, accentDeep, border, surface, text, textMuted } = theme.colors;
  const { deal, row } = data;
  const teal = theme.scheme === 'dark' ? accent : accentDeep;
  const stage = row ? CASE_STAGE[row.stage] : undefined;
  const Glyph = row?.stage === 'resolved' ? ShieldCheck : LockKeyhole;
  const status = DEAL_STATUS[deal.status];

  return (
    <View style={[styles.header, { backgroundColor: surface, borderColor: border }]}>
      <ScreenHeader
        onBack={onBack}
        style={styles.bar}
        titleContent={
          <View style={styles.identity}>
            <Avatar name={participant} size={36} style={{ backgroundColor: withAlpha(teal, 0.12) }}
              icon={specialist ? ({ color, size }) => <ShieldCheck size={size} color={color} strokeWidth={1.7} /> : undefined} />
            <View style={styles.copy}>
              <AppText variant="titleXs" accessibilityRole="header" numberOfLines={1}
                accessibilityLabel={specialist ? `${deal.title}, Dispute desk` : `${participant}, ${participantRole}`}>
                {specialist ? deal.title : participant}
              </AppText>
              <AppText variant="captionLg" tone="muted" numberOfLines={1}>{specialist ? participant : deal.title}</AppText>
              {messagingAs ? <AppText variant="caption" tone="muted">{messagingAs}</AppText> : null}
              {!row && !messagingAs ? (
                <View style={styles.status}>
                  <View style={[styles.statusDot, { backgroundColor: status.tone === 'accent' ? teal : textMuted }]} />
                  <AppText variant="caption" tone="muted" numberOfLines={1}>{status.label}</AppText>
                </View>
              ) : null}
            </View>
          </View>
        }
        right={onOptions ? (
          <Touchable onPress={onOptions} accessibilityLabel="Conversation options" hitSlop={2} style={styles.option}>
            <EllipsisVertical size={20} strokeWidth={1.8} color={text} />
          </Touchable>
        ) : undefined}
      />
      {row && stage ? (
        <View style={styles.caseInset}>
          <Card
            padding={spacing.sm}
            radius={theme.radius.sm}
            style={{ ...styles.case, backgroundColor: withAlpha(teal, 0.08) }}
            accessibilityLabel={`Case details, ${stage}`}
            onPress={onCase}
          >
            <Glyph size={18} color={teal} strokeWidth={1.7} />
            <View style={styles.copy}>
              <AppText variant="bodyMedium">{stage}</AppText>
              <AppText variant="captionLg" tone="muted">
                {row.stage === 'resolved' ? row.reference : `Funds on hold · Due ${chatDeadline(row.deadline)}`}
              </AppText>
            </View>
            {onCase ? <ChevronRight size={17} color={textMuted} strokeWidth={1.7} /> : null}
          </Card>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { borderBottomWidth: 0.5 },
  bar: { gap: spacing.sm },
  option: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statusDot: { width: 5, height: 5, borderRadius: 3 },
  caseInset: { paddingHorizontal: GUTTER, paddingBottom: spacing.md },
  case: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
});
