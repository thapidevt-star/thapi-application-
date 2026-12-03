import { memo, useCallback } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { haptics } from '@/lib/haptics';

import { timing } from '@/constants/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface TouchableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  pressScale?: number;
  haptic?: 'light' | 'medium' | 'selection' | 'none';
}

function TouchableImpl({
  style,
  pressScale = 0.97,
  haptic = 'light',
  onPressIn,
  disabled,
  ...rest
}: TouchableProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const reduceMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: reduceMotion ? [] : [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = useCallback<NonNullable<PressableProps['onPressIn']>>(
    (event) => {
      scale.set(withTiming(pressScale, timing.fast));
      opacity.set(withTiming(0.9, timing.fast));
      if (haptic === 'light') haptics.light();
      else if (haptic === 'medium') haptics.medium();
      else if (haptic === 'selection') haptics.selection();
      onPressIn?.(event);
    },
    [haptic, onPressIn, opacity, pressScale, scale]
  );

  const handlePressOut = useCallback(() => {
    scale.set(withTiming(1, timing.fast));
    opacity.set(withTiming(1, timing.fast));
  }, [opacity, scale]);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={disabled ? undefined : handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animatedStyle]}
      {...rest}
    />
  );
}

export const Touchable = memo(TouchableImpl);
