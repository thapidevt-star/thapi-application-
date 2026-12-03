import { ArrowLeftRight, ChevronRight, FileText, Flag, X } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { withAlpha } from '@/components/ui/Badge';
import { Card, Divider } from '@/components/ui/Card';
import { Touchable } from '@/components/ui/Pressable';
import { Sheet } from '@/components/ui/Sheet';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

interface ConversationOptionsSheetProps {
  open: boolean;
  onClose: () => void;
  onViewDeal: () => void;
  onReport?: () => void;
  roleAction?: { label: string; disabled: boolean; onPress: () => void };
}

interface OptionRowProps {
  label: string;
  icon: LucideIcon;
  iconColor: string;
  disabled?: boolean;
  onPress: () => void;
}

function OptionRow({ label, icon: Icon, iconColor, disabled = false, onPress }: OptionRowProps) {
  const theme = useTheme();

  return (
    <Touchable onPress={onPress} disabled={disabled} accessibilityLabel={label} accessibilityState={{ disabled }}
      pressScale={0.99} style={[styles.row, disabled && styles.disabled]}>
      <View style={[styles.icon, { backgroundColor: withAlpha(iconColor, 0.12) }]}>
        <Icon size={18} color={iconColor} strokeWidth={1.7} />
      </View>
      <AppText variant="bodyMedium" style={styles.label}>{label}</AppText>
      <ChevronRight size={16} color={theme.colors.textMuted} strokeWidth={1.7} />
    </Touchable>
  );
}

export function ConversationOptionsSheet({ open, onClose, onViewDeal, onReport, roleAction }: ConversationOptionsSheetProps) {
  const theme = useTheme();
  const { accent, accentDeep, surfaceAlt, textMuted, warning } = theme.colors;

  return (
    <Sheet open={open} onClose={onClose}>
      <View style={styles.content}>
        <View style={styles.header}>
          <AppText variant="title" accessibilityRole="header" style={styles.label}>Conversation options</AppText>
          <Touchable onPress={onClose} accessibilityLabel="Close conversation options" style={[styles.close, { backgroundColor: surfaceAlt }]}>
            <X size={18} color={textMuted} strokeWidth={1.8} />
          </Touchable>
        </View>
        <Card padding="none" radius={theme.radius.lg} style={styles.group}>
          <OptionRow label="View Deal details" icon={FileText} iconColor={theme.scheme === 'dark' ? accent : accentDeep} onPress={onViewDeal} />
          {onReport ? (
            <>
              <Divider style={styles.divider} />
              <OptionRow label="Report an issue" icon={Flag} iconColor={warning} onPress={onReport} />
            </>
          ) : null}
        </Card>
        {roleAction ? (
          <Card tone="alt" padding="none" radius={theme.radius.lg} style={styles.group}>
            <OptionRow {...roleAction} icon={ArrowLeftRight} iconColor={textMuted} />
          </Card>
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  group: { overflow: 'hidden' },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  icon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1 },
  divider: { marginLeft: 58, marginRight: spacing.md },
  disabled: { opacity: 0.45 },
});
