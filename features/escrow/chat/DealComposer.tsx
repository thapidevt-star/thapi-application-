import { useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, TextInput, View } from 'react-native';
import { ArrowUp, LockKeyhole, Paperclip } from 'lucide-react-native';

import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { DealMessageDraft, PendingDealAttachment } from '@/lib/dealChat/attachmentFile';
import { chooseDealAttachment } from '@/lib/dealChat/attachmentStorage';
import { errorMessage } from '@/lib/errors';
import { DEAL_MESSAGE_LIMIT } from '@/utils/deals';
import { DealAttachmentRow } from './DealAttachmentRow';

interface DealComposerProps {
  placeholder: string;
  sending: boolean;
  readOnly: boolean;
  onSend: (draft: DealMessageDraft) => Promise<unknown>;
}

export function DealComposer({ placeholder, sending, readOnly, onSend }: DealComposerProps) {
  const theme = useTheme();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [attachment, setAttachment] = useState<PendingDealAttachment>();
  const [choosing, setChoosing] = useState(false);
  const submitting = useRef(false);
  const { accent, border, inputBorder, inputSurface, onAccent, surface, surfaceAlt, text, textMuted } = theme.colors;
  const sendButton = theme.scheme === 'dark' ? accent : theme.hero.walletBg;
  const canSend = !sending && !choosing && Boolean(draft.trim() || attachment);

  const attach = async () => {
    if (choosing || sending) return;
    setChoosing(true);
    setError('');
    try {
      const file = await chooseDealAttachment();
      if (file) setAttachment(file);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setChoosing(false);
    }
  };

  const submit = async () => {
    if (!canSend || submitting.current) return;
    submitting.current = true;
    setError('');
    try {
      await onSend({ text: draft.trim(), attachment });
      setDraft((current) => current === draft ? '' : current);
      setAttachment(undefined);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      submitting.current = false;
    }
  };

  return (
    <View style={[styles.footer, { backgroundColor: surface, borderColor: border }]}>
      {readOnly ? (
        <View style={styles.closed}>
          <LockKeyhole size={15} strokeWidth={1.7} color={textMuted} />
          <AppText variant="label" tone="muted">This conversation is closed</AppText>
        </View>
      ) : (
        <>
          {error ? <AppText variant="captionLg" tone="danger" accessibilityRole="alert">{error}</AppText> : null}
          {attachment ? (
            <DealAttachmentRow file={attachment.file} disabled={sending || choosing} onRemove={() => { setAttachment(undefined); setError(''); }} />
          ) : null}
          <View style={styles.row}>
            <Touchable accessibilityLabel="Attach file" accessibilityHint="Choose a PDF or image up to 10 MB"
              accessibilityState={{ busy: choosing }} onPress={() => void attach()} disabled={sending || choosing}
              style={[styles.attach, { borderColor: border }]}>
              {choosing ? <ActivityIndicator size="small" color={textMuted} /> : <Paperclip size={20} color={textMuted} strokeWidth={1.7} />}
            </Touchable>
            <TextInput
              accessibilityLabel="Write a message"
              placeholder={placeholder}
              placeholderTextColor={textMuted}
              multiline
              rows={Platform.OS === 'web' ? 1 : undefined}
              maxLength={DEAL_MESSAGE_LIMIT}
              maxFontSizeMultiplier={1.3}
              selectionColor={accent}
              value={draft}
              onChangeText={setDraft}
              style={[theme.type.body, styles.input, { color: text, backgroundColor: inputSurface, borderColor: inputBorder }]}
            />
            <Touchable
              accessibilityLabel="Send message"
              accessibilityState={{ disabled: !canSend, busy: sending }}
              onPress={() => void submit()}
              disabled={!canSend}
              style={[styles.send, { backgroundColor: canSend ? sendButton : surfaceAlt }]}
            >
              {sending ? <ActivityIndicator size="small" color={textMuted} /> : <ArrowUp size={21} strokeWidth={2} color={canSend ? onAccent : textMuted} />}
            </Touchable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { borderTopWidth: 0.5, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  attach: { width: 48, height: 48, borderRadius: 16, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, minHeight: 48, maxHeight: 104, borderRadius: 16, borderWidth: 0.5, paddingHorizontal: spacing.md, paddingTop: 13, paddingBottom: 13 },
  send: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  closed: { minHeight: 44, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm },
});
