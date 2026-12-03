import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 32,
  },
  header: {
    marginBottom: 32,
  },
  subtitle: {
    marginTop: 8,
  },
  field: {
    marginBottom: 18,
  },
  reveal: {
    paddingLeft: 12,
    paddingVertical: 8,
  },
  forgot: {
    alignSelf: 'flex-end',
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginTop: -6,
    marginBottom: 10,
  },
  formError: {
    marginTop: 2,
    marginBottom: 12,
  },
  submit: {
    marginTop: 12,
  },
  demo: {
    marginTop: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 28,
  },
  footerLink: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
});
