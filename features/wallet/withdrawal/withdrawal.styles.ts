import { StyleSheet } from 'react-native';

import { GUTTER } from '@/components/ui/Screen';
import { spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 16,
  },
  savedAccount: { marginBottom: spacing['2xl'] },
  gutter: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  amountContent: {
    paddingHorizontal: GUTTER,
    paddingTop: spacing.lg,
    justifyContent: 'space-between',
    gap: spacing['2xl'],
  },
  amountOverview: { gap: spacing.lg },
  amountRecipient: {
    alignSelf: 'center',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  amountRecipientName: { flexShrink: 1 },
  amountControls: { gap: spacing.sm },
  amountBalance: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  availableBalance: { flex: 1, minWidth: 0, gap: 2 },
  field: {
    marginTop: 24,
  },
  fieldLabel: {
    marginBottom: 8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  selectorLabel: {
    flex: 1,
  },
  bankHint: {
    marginTop: 8,
    marginLeft: 4,
  },
  lockedHint: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 10,
    paddingHorizontal: 4,
  },
});
