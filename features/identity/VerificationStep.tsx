import { StyleSheet, View } from 'react-native';
import { ArrowRight, CircleCheck, LockKeyhole, type LucideIcon } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';

interface VerificationStepProps {
  title: string;
  text: string;
  icon: LucideIcon;
  done: boolean;
  disabled?: boolean;
  onPress?: () => void;
}

export function VerificationStep({ title, text, icon: Glyph, done, disabled = false, onPress }: VerificationStepProps) {
  const theme = useTheme();
  const End = done ? CircleCheck : disabled ? LockKeyhole : ArrowRight;
  return (
    <Card padding={14} radius={theme.radius.lg} onPress={disabled ? undefined : onPress} accessibilityLabel={title + ', ' + text}>
      <View style={styles.row}>
        <View style={[styles.icon, { borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt }]}>
          <Glyph size={19} color={done ? theme.colors.accent : theme.colors.textMuted} strokeWidth={1.6} />
        </View>
        <View style={styles.copy}>
          <AppText variant="bodyMedium">{title}</AppText>
          <AppText variant="captionLg" tone="muted">{text}</AppText>
        </View>
        <End size={18} color={done ? theme.colors.accent : theme.colors.textMuted} strokeWidth={1.6} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 3 },
});
