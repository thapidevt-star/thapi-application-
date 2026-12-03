import { memo, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from './Text';
import { useTheme } from '@/hooks/useTheme';

export type BadgeTone = 'neutral' | 'accent' | 'warning' | 'danger' | 'muted';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: (props: { color: string; size: number }) => ReactNode;
  dot?: boolean;
  style?: ViewStyle;
}

function BadgeImpl({ label, tone = 'neutral', icon, dot = false, style }: BadgeProps) {
  const theme = useTheme();

  const palette: Record<BadgeTone, { fill: string; content: string }> = {
    neutral: { fill: theme.colors.surfaceAlt, content: theme.colors.text },
    muted: { fill: theme.colors.surfaceAlt, content: theme.colors.textMuted },
    accent: { fill: withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.16 : 0.12), content: theme.colors.accent },
    warning: { fill: withAlpha(theme.colors.warning, theme.scheme === 'dark' ? 0.16 : 0.14), content: theme.colors.warning },
    danger: { fill: withAlpha(theme.colors.danger, theme.scheme === 'dark' ? 0.16 : 0.12), content: theme.colors.danger },
  };

  const skin = palette[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: skin.fill, borderRadius: theme.radius.pill },
        style,
      ]}
    >
      {dot ? <View style={[styles.dot, { backgroundColor: skin.content }]} /> : null}
      {icon ? icon({ color: skin.content, size: 12 }) : null}
      <AppText variant="caption" style={{ color: skin.content }}>
        {label}
      </AppText>
    </View>
  );
}

export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

export const Badge = memo(BadgeImpl);
