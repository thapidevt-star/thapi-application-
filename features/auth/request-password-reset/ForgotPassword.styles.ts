import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  header: {
    marginBottom: 32,
  },
  heading: {
    marginTop: 10,
  },
  blurb: {
    marginTop: 12,
    lineHeight: 21,
  },
  field: {
    marginBottom: 18,
  },
  formError: {
    marginTop: 2,
    marginBottom: 12,
  },
  notice: {
    padding: 16,
    marginTop: 28,
  },
  noticeText: {
    lineHeight: 18,
  },
});
