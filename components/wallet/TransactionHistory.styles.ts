import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';
import { spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  skeleton: {
    gap: 12,
  },
  groupedState: {
    marginHorizontal: GUTTER,
    marginTop: spacing.md,
  },
  rowWrap: {
    paddingHorizontal: GUTTER,
  },
  floating: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    opacity: 0.96,
  },
});
