import { memo } from 'react';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { styles } from './pinPad.styles';

interface PinDotProps {
  index: number;
  total: number;
  filled: boolean;
  error: boolean;
  loading: boolean;
  wave: SharedValue<number>;
}

export const PinDot = memo(function PinDot({ index, total, filled, error, loading, wave }: PinDotProps) {
  const theme = useTheme();

  const animatedStyle = useAnimatedStyle(() => {
    if (!loading) return { opacity: 1, transform: [{ scale: 1 }] };

    const head = interpolate(wave.value, [0, 1], [-1, total]);
    const nearness = Math.max(0, 1 - Math.abs(head - index));

    return {
      opacity: 0.4 + nearness * 0.6,
      transform: [{ scale: 1 + nearness * 0.5 }],
    };
  }, [index, loading, total]);

  const fill = error ? theme.colors.danger : theme.colors.accent;

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          backgroundColor: filled ? fill : 'transparent',
          borderColor: error || (loading && filled) ? fill : theme.colors.border,
        },
        animatedStyle,
      ]}
    />
  );
});
