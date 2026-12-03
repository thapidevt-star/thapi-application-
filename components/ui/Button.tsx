import { memo, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './Text';
import { Touchable, type TouchableProps } from './Pressable';
import { useTheme } from '@/hooks/useTheme';

export type ButtonVariant = 'primary' | 'ghost' | 'surface' | 'danger' | 'plain';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: (props: { color: string; size: number }) => ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  contentColor?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  hitSlop?: TouchableProps['hitSlop'];
  testID?: string;
}

const SIZES: Record<ButtonSize, { height: number; paddingHorizontal: number; gap: number; icon: number }> = {
  sm: { height: 38, paddingHorizontal: 16, gap: 6, icon: 16 },
  md: { height: 48, paddingHorizontal: 22, gap: 8, icon: 18 },
  lg: { height: 56, paddingHorizontal: 26, gap: 10, icon: 20 },
};

function ButtonImpl({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  contentColor,
  style,
  accessibilityLabel,
  accessibilityHint,
  hitSlop,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const metrics = SIZES[size];
  const inactive = disabled || loading;

  const surface: Record<ButtonVariant, { background: string; border: string; content: string }> = {
    primary: {
      background: theme.colors.accent,
      border: theme.colors.accent,
      content: theme.colors.onAccent,
    },
    ghost: {
      background: 'transparent',
      border: theme.colors.border,
      content: theme.colors.text,
    },
    surface: {
      background: theme.colors.surfaceAlt,
      border: theme.colors.surfaceAlt,
      content: theme.colors.text,
    },
    danger: {
      background: theme.colors.danger,
      border: theme.colors.danger,
      content: theme.scheme === 'dark' ? '#2A0B0B' : '#FFFFFF',
    },
    plain: {
      background: 'transparent',
      border: 'transparent',
      content: theme.colors.accent,
    },
  };

  const skin = surface[variant];
  const foreground = contentColor ?? skin.content;

  return (
    <Touchable
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      haptic={variant === 'primary' || variant === 'danger' ? 'medium' : 'light'}
      accessibilityRole="button"
      hitSlop={hitSlop}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={[
        styles.base,
        {
          height: metrics.height,
          paddingHorizontal: metrics.paddingHorizontal,
          borderRadius: theme.radius.pill,
          backgroundColor: skin.background,
          borderColor: skin.border,
          gap: metrics.gap,
          opacity: inactive ? 0.45 : 1,
        },
        fullWidth ? styles.fullWidth : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={foreground} />
      ) : (
        <View style={[styles.row, { gap: metrics.gap }]}>
          {icon && iconPosition === 'left'
            ? icon({ color: foreground, size: metrics.icon })
            : null}
          <AppText
            variant={size === 'sm' ? 'label' : 'bodyMedium'}
            style={{ color: foreground }}
            numberOfLines={1}
          >
            {label}
          </AppText>
          {icon && iconPosition === 'right'
            ? icon({ color: foreground, size: metrics.icon })
            : null}
        </View>
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
});

export const Button = memo(ButtonImpl);
