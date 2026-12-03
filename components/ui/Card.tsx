import { memo, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { Touchable } from './Pressable';
import { useTheme } from '@/hooks/useTheme';

export interface CardProps {
  children: ReactNode;
  tone?: 'surface' | 'alt' | 'transparent';
  padding?: number | 'none';
  radius?: number;
  bordered?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

function CardImpl({
  children,
  tone = 'surface',
  padding = 20,
  radius,
  bordered = true,
  onPress,
  style,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: CardProps) {
  const theme = useTheme();

  const background =
    tone === 'surface'
      ? theme.colors.surface
      : tone === 'alt'
        ? theme.colors.surfaceAlt
        : 'transparent';

  const composed: ViewStyle = {
    backgroundColor: background,
    borderRadius: radius ?? theme.radius.xl,
    padding: padding === 'none' ? 0 : padding,
    borderWidth: bordered ? StyleSheet.hairlineWidth : 0,
    borderColor: theme.colors.border,
  };

  if (onPress) {
    return (
      <Touchable
        testID={testID}
        onPress={onPress}
        pressScale={0.985}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={[composed, style ?? {}]}
      >
        {children}
      </Touchable>
    );
  }

  return (
    <View testID={testID} accessibilityLabel={accessibilityLabel} style={[composed, style]}>
      {children}
    </View>
  );
}

export const Card = memo(CardImpl);

export interface DividerProps {
  spacing?: number;
  style?: ViewStyle;
}

function DividerImpl({ spacing = 0, style }: DividerProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          height: StyleSheet.hairlineWidth,
          backgroundColor: theme.colors.border,
          marginVertical: spacing,
        },
        style,
      ]}
    />
  );
}

export const Divider = memo(DividerImpl);
