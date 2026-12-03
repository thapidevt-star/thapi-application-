import { memo } from 'react';
import { StyleSheet, Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { Theme } from '@/constants/theme';

export type TextVariant = keyof Theme['type'];

export type TextTone =
  | 'default'
  | 'muted'
  | 'accent'
  | 'positive'
  | 'danger'
  | 'warning'
  | 'onAccent'
  | 'onHero'
  | 'onHeroMuted';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
  numeric?: boolean;
  uppercase?: boolean;
  center?: boolean;
}

function AppTextImpl({
  variant = 'body',
  tone = 'default',
  numeric = false,
  uppercase = false,
  center = false,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();

  const toneColor: Record<TextTone, string> = {
    default: theme.colors.text,
    muted: theme.colors.textMuted,
    accent: theme.colors.accent,
    positive: theme.colors.positive,
    danger: theme.colors.danger,
    warning: theme.colors.warning,
    onAccent: theme.colors.onAccent,
    onHero: theme.hero.text,
    onHeroMuted: theme.hero.textMuted,
  };

  const composed: TextStyle = {
    ...theme.type[variant],
    color: toneColor[tone],
    ...(numeric ? theme.tabularNums : null),
    ...(uppercase ? { textTransform: 'uppercase' } : null),
    ...(center ? { textAlign: 'center' } : null),
  };

  return (
    <RNText
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={StyleSheet.compose(composed, style)}
    />
  );
}

export const AppText = memo(AppTextImpl);
