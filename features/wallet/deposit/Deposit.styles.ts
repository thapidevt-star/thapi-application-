import { StyleSheet } from 'react-native';

import { GUTTER } from '@/components/ui/Screen';
import { spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: spacing.md,
    paddingBottom: spacing['4xl'],
  },
  accountDetails: { gap: spacing.lg },
  intro: { gap: spacing.xs },
  accountCard: { gap: spacing.md },
  numberBlock: { flex: 1, minWidth: 0, gap: spacing.xs },
  number: { fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  detailValue: { flexShrink: 1, textAlign: 'right' },
});
