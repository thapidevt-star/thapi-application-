import { Easing } from 'react-native-reanimated';

export const duration = {
  fast: 140,
  base: 240,
  slow: 340,
  count: 900,
} as const;

export const easing = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
} as const;

export const spring = {
  snappy: { damping: 22, stiffness: 260, mass: 0.9 },
  soft: { damping: 26, stiffness: 180, mass: 1 },
} as const;

export const timing = {
  fast: { duration: duration.fast, easing: easing.out },
  base: { duration: duration.base, easing: easing.out },
  slow: { duration: duration.slow, easing: easing.out },
} as const;
