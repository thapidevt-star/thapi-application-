import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingBottom: 40,
  },
  skeleton: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 24,
  },
  skeletonBlock: {
    alignSelf: 'stretch',
    marginTop: 24,
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  footnote: {
    marginTop: 6,
  },
});
