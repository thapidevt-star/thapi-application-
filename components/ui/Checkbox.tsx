import { memo, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Check } from 'lucide-react-native';

import { AppText } from './Text';
import { Touchable } from './Pressable';
import { withAlpha } from './Badge';
import { useTheme } from '@/hooks/useTheme';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel: string;
}

function CheckboxImpl({
  checked,
  onChange,
  label,
  disabled = false,
  style,
  accessibilityLabel,
}: CheckboxProps) {
  const theme = useTheme();

  return (
    <Touchable
      onPress={() => onChange(!checked)}
      disabled={disabled}
      haptic="selection"
      pressScale={0.99}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.row,
        {
          backgroundColor: checked
            ? withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.1 : 0.07)
            : theme.colors.surfaceAlt,
          borderColor: checked ? theme.colors.accent : theme.colors.border,
          borderRadius: theme.radius.lg,
          opacity: disabled ? 0.5 : 1,
        },
        style ?? {},
      ]}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: checked ? theme.colors.accent : 'transparent',
            borderColor: checked ? theme.colors.accent : theme.colors.textMuted,
            borderRadius: 7,
          },
        ]}
      >
        {checked ? <Check size={14} strokeWidth={3} color={theme.colors.onAccent} /> : null}
      </View>

      {typeof label === 'string' ? (
        <AppText variant="captionLg" tone="muted" style={styles.label}>
          {label}
        </AppText>
      ) : (
        <View style={styles.label}>{label}</View>
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  box: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginTop: 1,
  },
  label: {
    flex: 1,
  },
});

export const Checkbox = memo(CheckboxImpl);
