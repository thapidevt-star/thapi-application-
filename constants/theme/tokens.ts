

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  card: 24,
  xl: 28,
  pill: 999,
} as const;

export const fonts = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
} as const;

export const tabularNums = { fontVariant: ['tabular-nums' as const] };

export const type = {
  displayXl: {
    fontFamily: fonts.semibold,
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -1.4,
  },
  displayLg: {
    fontFamily: fonts.semibold,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.2,
  },
  display: {
    fontFamily: fonts.semibold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -1,
  },
  titleLg: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.4,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.3,
  },
  titleXs: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  bodyLg: {
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 24,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  bodyMedium: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  labelRegular: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.2,
  },
  captionLg: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
} as const;
