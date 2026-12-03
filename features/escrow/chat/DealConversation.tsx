import { Fragment, useRef, type ReactNode } from 'react';
import { MessageCircle } from 'lucide-react-native';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { DealMessageDraft } from '@/lib/dealChat/attachmentFile';
import type { DealChatRole } from '@/types/domain/escrow';
import { DealComposer } from './DealComposer';
import { DealMessageEntry } from './DealMessageEntry';
import { chatDayLabel, sameMessageGroup, type ConversationEntry } from './dealChatPresentation';

interface DealConversationProps {
  header: ReactNode;
  entries: ConversationEntry[];
  names: Partial<Record<DealChatRole, string>>;
  viewer: DealChatRole;
  placeholder: string;
  sending: boolean;
  readOnly: boolean;
  onSend: (draft: DealMessageDraft) => Promise<unknown>;
}

export function DealConversation({ header, entries, names, viewer, placeholder, sending, readOnly, onSend }: DealConversationProps) {
  const theme = useTheme();
  const list = useRef<ScrollViewInstance>(null);
  const nearEnd = useRef(true);
  const scrollToMessages = (animated: boolean) => { list.current?.scrollToEnd({ animated }); };
  const send = async (draft: DealMessageDraft) => {
    nearEnd.current = true;
    await onSend(draft);
    scrollToMessages(true);
  };

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.shell}>
        {header}
        <ScrollView
          ref={list}
          style={styles.fill}
          contentContainerStyle={styles.thread}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          onContentSizeChange={() => { if (nearEnd.current) scrollToMessages(false); }}
          onLayout={() => { if (nearEnd.current) scrollToMessages(false); }}
          onScroll={({ nativeEvent }) => {
            nearEnd.current = nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height - nativeEvent.contentOffset.y < 96;
          }}
          scrollEventThrottle={48}
          showsVerticalScrollIndicator={false}
        >
          {entries.length ? entries.map((entry, index) => {
            const day = chatDayLabel(entry.at);
            const previous = entries[index - 1];
            return (
              <Fragment key={entry.id}>
                {!previous || chatDayLabel(previous.at) !== day ? (
                  <View style={styles.date}>
                    <View style={[styles.dateLine, { backgroundColor: theme.colors.border }]} />
                    <AppText variant="caption" tone="muted">{day}</AppText>
                    <View style={[styles.dateLine, { backgroundColor: theme.colors.border }]} />
                  </View>
                ) : null}
                <DealMessageEntry entry={entry} name={entry.kind === 'message' ? names[entry.sender] : undefined} viewer={viewer}
                  firstInGroup={!sameMessageGroup(previous, entry)} lastInGroup={!sameMessageGroup(entry, entries[index + 1])} />
              </Fragment>
            );
          }) : (
            <View style={styles.empty}>
              <View style={[styles.emptyGlyph, { backgroundColor: theme.colors.surfaceAlt }]}>
                <MessageCircle size={22} strokeWidth={1.6} color={theme.colors.textMuted} />
              </View>
              <AppText variant="titleXs" center>{readOnly ? 'No messages' : 'Start the conversation'}</AppText>
              {!readOnly ? <AppText variant="body" tone="muted" center>Ask about the terms or arrange delivery here.</AppText> : null}
            </View>
          )}
        </ScrollView>
        <DealComposer key={viewer} placeholder={placeholder} readOnly={readOnly} sending={sending} onSend={send} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shell: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center' },
  thread: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  date: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  dateLine: { flex: 1, height: 0.5 },
  empty: { flex: 1, minHeight: 170, justifyContent: 'center', alignItems: 'center', gap: spacing.sm, padding: spacing.xl },
  emptyGlyph: { width: 48, height: 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
});
