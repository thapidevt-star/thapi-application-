import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
    paddingHorizontal: GUTTER,
  },
  gutter: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  field: {
    marginTop: 24,
  },
  summary: {
    marginTop: 28,
    gap: 4,
  },
  footerNote: {
    marginTop: 2,
  },
});
