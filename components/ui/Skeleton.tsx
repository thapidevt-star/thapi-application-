import { memo, useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/useTheme';

export interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}

function SkeletonImpl({ width = '100%', height = 16, radius, style }: SkeletonProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 0.6;
      return;
    }
    progress.value = withRepeat(
      withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
    return () => cancelAnimation(progress);
  }, [progress, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          height,
          borderRadius: radius ?? theme.radius.sm,
          backgroundColor: theme.colors.surfaceAlt,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export const Skeleton = memo(SkeletonImpl);

function SkeletonRowImpl({ flat = false }: { flat?: boolean }) {
  const theme = useTheme();
  const iconSize = flat ? 38 : 48;
  return (
    <View
      style={[
        styles.row,
        flat ? styles.flatRow : {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Skeleton width={iconSize} height={iconSize} radius={iconSize / 2} />
      <View style={styles.rowBody}>
        <Skeleton width="62%" height={14} />
        <Skeleton width="38%" height={11} />
      </View>
      <View style={styles.rowTail}>
        <Skeleton width={72} height={14} />
        <Skeleton width={44} height={10} />
      </View>
    </View>
  );
}

export const SkeletonRow = memo(SkeletonRowImpl);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    marginHorizontal: 15,
  },
  flatRow: {
    minHeight: 62,
    marginHorizontal: 0,
    paddingHorizontal: 0,
    paddingVertical: 10,
    gap: 10,
  },
  rowBody: {
    flex: 1,
    gap: 8,
  },
  rowTail: {
    alignItems: 'flex-end',
    gap: 8,
  },
});
