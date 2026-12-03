import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 32,
  },
  header: {
    marginBottom: 24,
  },
  heading: {
    marginTop: 10,
  },
  blurb: {
    marginTop: 12,
    lineHeight: 21,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    marginBottom: 26,
  },
  noticeText: {
    flex: 1,
    lineHeight: 18,
  },
  field: {
    marginBottom: 18,
  },
  reveal: {
    paddingLeft: 12,
    paddingVertical: 8,
  },
  formError: {
    marginTop: 2,
    marginBottom: 12,
  },
  submit: {
    marginTop: 12,
  },
  restart: {
    alignSelf: 'center',
    marginTop: 12,
  },
});
