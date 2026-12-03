import { memo, useEffect } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from './Text';
import { useTheme } from '@/hooks/useTheme';
import { useUiStore } from '@/store/ui';

const SPIN_MS = 1_100;

export interface SpinnerProps {
  size?: number;
  color?: string;
  weight?: number;
}

function SpinnerImpl({ size = 34, color, weight }: SpinnerProps) {
  const theme = useTheme();

  const tint = color ?? theme.colors.accent;
  const stroke = weight ?? Math.max(2.5, size * 0.1);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const spin = useSharedValue(0);

  useEffect(() => {
    spin.value = 0;
    spin.value = withRepeat(
      withTiming(360, { duration: SPIN_MS, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(spin);
  }, [spin]);

  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));

  return (
    <Animated.View style={[{ width: size, height: size }, spinStyle]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={tint}
          strokeOpacity={0.18}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={tint}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference * 0.28} ${circumference * 0.72}`}
        />
      </Svg>
    </Animated.View>
  );
}

export const Spinner = memo(SpinnerImpl);

export function LoadingOverlayHost() {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const message = useUiStore((state) => state.loadingOverlay);

  const visible = message !== null;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
      }}
    >
      <Animated.View
        entering={reduceMotion ? undefined : FadeIn.duration(160)}
        exiting={reduceMotion ? undefined : FadeOut.duration(140)}
        style={[styles.scrim, { backgroundColor: theme.colors.scrim }]}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={message ?? undefined}
        accessibilityLiveRegion="polite"
      >
        <View
          style={[
            styles.panel,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.xl,
            },
          ]}
        >
          <Spinner size={38} />
          {message ? (
            <AppText variant="bodyMedium" style={styles.message} numberOfLines={3}>
              {message}
            </AppText>
          ) : null}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  panel: {
    minWidth: 180,
    maxWidth: 300,
    alignItems: 'center',
    gap: 18,
    paddingHorizontal: 28,
    paddingVertical: 30,
    borderWidth: StyleSheet.hairlineWidth,
  },
  message: {
    textAlign: 'center',
  },
});
