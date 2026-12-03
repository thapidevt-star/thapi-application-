import { ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { withAlpha } from '@/components/ui/Badge';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { DealChatRole } from '@/types/domain/escrow';
import { DealAttachmentRow } from './DealAttachmentRow';
import { chatTime, type ConversationEntry } from './dealChatPresentation';

interface DealMessageEntryProps {
  entry: ConversationEntry;
  name?: string;
  viewer: DealChatRole;
  firstInGroup: boolean;
  lastInGroup: boolean;
}

export function DealMessageEntry({ entry, name, viewer, firstInGroup, lastInGroup }: DealMessageEntryProps) {
  const theme = useTheme();
  const { accent, accentDeep, border, surface } = theme.colors;
  const teal = theme.scheme === 'dark' ? accent : accentDeep;
  const tint = withAlpha(teal, theme.scheme === 'dark' ? 0.13 : 0.10);
  const timestampColor = theme.scheme === 'light' ? { color: withAlpha(theme.colors.text, 0.64) } : undefined;

  if (entry.kind === 'notice') {
    return (
      <View style={[styles.notice, { borderColor: border, backgroundColor: surface }]}>
        <View style={[styles.noticeIcon, { backgroundColor: tint }]}>
          <ShieldCheck size={17} color={teal} strokeWidth={1.7} />
        </View>
        <View style={styles.noticeCopy}>
          <AppText variant="label">{entry.title}</AppText>
          <AppText variant="captionLg" tone="muted">{entry.text}</AppText>
        </View>
      </View>
    );
  }

  const sent = entry.sender === viewer;
  const specialist = entry.sender === 'thapi';
  const icon = specialist ? ({ color, size }: { color: string; size: number }) => (
    <ShieldCheck size={size + 2} color={color} strokeWidth={1.9} />
  ) : undefined;

  return (
    <View style={[styles.row, sent && styles.sent, lastInGroup && styles.groupEnd]}>
      {!sent ? (
        <View style={styles.avatar}>
          {firstInGroup ? <Avatar size={28} name={name} icon={icon} /> : null}
        </View>
      ) : null}
      <View style={[styles.message, sent && styles.sentMessage, entry.attachment && styles.fileMessage]}>
        {firstInGroup && (specialist || !sent) ? (
          <AppText variant="captionLg" tone="muted" style={specialist && { color: teal }}>
            {name}{specialist ? ' · Specialist' : ''}
          </AppText>
        ) : null}
        <View style={[
          styles.bubble, sent ? styles.sentBubble : styles.receivedBubble, entry.attachment && styles.fileBubble,
          { backgroundColor: sent || specialist ? tint : surface, borderColor: sent || specialist ? 'transparent' : border },
        ]}>
          {entry.attachment ? <DealAttachmentRow file={entry.attachment} /> : null}
          {entry.text ? <AppText variant="body" style={entry.attachment && styles.fileCaption}>{entry.text}</AppText> : null}
          {lastInGroup ? (
            <AppText variant="caption" tone="muted" style={[styles.timestamp, entry.attachment && styles.fileTimestamp, timestampColor]}>
              {chatTime(entry.at)}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, maxWidth: '94%', marginBottom: spacing.xs },
  groupEnd: { marginBottom: spacing.lg },
  sent: { alignSelf: 'flex-end', maxWidth: '86%' },
  avatar: { width: 28, paddingTop: spacing.xl },
  message: { alignItems: 'flex-start', flexShrink: 1, gap: spacing.xs, minWidth: 0 },
  sentMessage: { alignItems: 'flex-end' },
  bubble: { maxWidth: '100%', borderWidth: 0.5, borderRadius: 16, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, gap: spacing.xs },
  receivedBubble: { borderTopLeftRadius: 6 },
  sentBubble: { borderTopRightRadius: 6 },
  fileMessage: { width: 272 },
  fileBubble: { width: '100%', padding: spacing.xs },
  fileCaption: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  timestamp: { alignSelf: 'flex-end' },
  fileTimestamp: { paddingHorizontal: spacing.sm, paddingBottom: spacing.xs },
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderWidth: 0.5, borderRadius: 14, marginBottom: spacing.lg },
  noticeIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  noticeCopy: { flex: 1, gap: 2 },
});
