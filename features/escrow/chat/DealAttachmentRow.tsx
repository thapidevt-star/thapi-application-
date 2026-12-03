import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { ArrowDownToLine, ArrowUpRight, FileText, ImageIcon, X } from 'lucide-react-native';
import { Platform, StyleSheet, View } from 'react-native';

import { withAlpha } from '@/components/ui/Badge';
import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { attachmentCaption } from '@/lib/dealChat/attachmentFile';
import { attachmentPreviewUri, openDealAttachment, releaseAttachmentPreview } from '@/lib/dealChat/attachmentStorage';
import { useToast } from '@/store/ui';
import type { DealAttachment } from '@/types/domain/escrow';

interface DealAttachmentRowProps {
  file: DealAttachment;
  onRemove?: () => void;
  disabled?: boolean;
}

export function DealAttachmentRow({ file, onRemove, disabled = false }: DealAttachmentRowProps) {
  const { colors, scheme, radius } = useTheme();
  const [thumbnail, setThumbnail] = useState<string>();
  const [opening, setOpening] = useState(false);
  const toast = useToast();
  const image = file.mimeType.startsWith('image/');
  const Glyph = image ? ImageIcon : FileText;
  const ActionGlyph = Platform.OS === 'web' ? ArrowDownToLine : ArrowUpRight;
  const accent = scheme === 'dark' ? colors.accent : colors.accentDeep;

  useEffect(() => {
    if (!image || onRemove) return;
    let mounted = true;
    let uri: string | undefined;
    void attachmentPreviewUri(file).then((loaded) => {
      if (!mounted) { releaseAttachmentPreview(loaded); return; }
      uri = loaded;
      setThumbnail(loaded);
    }).catch(() => undefined);
    return () => {
      mounted = false;
      if (uri) releaseAttachmentPreview(uri);
    };
  }, [file, image, onRemove]);

  const open = async () => {
    setOpening(true);
    try {
      await openDealAttachment(file);
    } catch (error) {
      toast.show({ tone: 'danger', message: error instanceof Error ? error.message : 'Could not open this attachment.' });
    } finally {
      setOpening(false);
    }
  };

  const label = (
    <>
      <View style={[styles.tile, { backgroundColor: withAlpha(accent, 0.1) }]}>
        <Glyph size={18} color={accent} strokeWidth={1.7} />
        {thumbnail ? (
          <Image source={{ uri: thumbnail }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} onError={() => setThumbnail(undefined)} />
        ) : null}
      </View>
      <View style={styles.label}>
        <AppText variant="label" numberOfLines={2}>{file.name}</AppText>
        <AppText variant="caption" tone="muted">{attachmentCaption(file)}</AppText>
      </View>
    </>
  );
  const surface = { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.sm };

  return onRemove ? (
    <View style={[styles.row, surface]}>
      {label}
      <Touchable accessibilityLabel={`Remove ${file.name}`} onPress={onRemove} disabled={disabled} style={styles.action}>
        <X size={17} strokeWidth={1.8} color={colors.textMuted} />
      </Touchable>
    </View>
  ) : (
    <Touchable accessibilityLabel={`${Platform.OS === 'web' ? 'Download' : 'Open'} ${file.name}`} accessibilityHint={attachmentCaption(file)}
      accessibilityState={{ busy: opening }} disabled={opening} onPress={() => void open()} style={[styles.row, styles.sent, surface]}>
      {label}
      <ActionGlyph size={17} strokeWidth={1.8} color={accent} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: StyleSheet.hairlineWidth, paddingLeft: spacing.sm, minHeight: 56 },
  sent: { paddingVertical: spacing.sm, paddingRight: spacing.md },
  tile: { width: 36, height: 36, borderRadius: spacing.sm, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, minWidth: 0, gap: 2 },
  action: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
