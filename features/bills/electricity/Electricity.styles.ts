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
  sectionLabel: {
    marginBottom: 12,
  },
  hint: {
    marginTop: 10,
  },
  footerNote: {
    marginTop: 2,
  },
});
