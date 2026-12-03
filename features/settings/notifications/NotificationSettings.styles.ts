import { StyleSheet } from 'react-native';

import { GUTTER } from '@/components/ui/Screen';
import { spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 540,
    paddingHorizontal: GUTTER,
    paddingTop: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  rowLabel: { flex: 1, minWidth: 0 },
});
