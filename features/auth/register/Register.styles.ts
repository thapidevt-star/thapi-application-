import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  subtitle: {
    marginTop: 10,
    marginBottom: 30,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  nameField: {
    flex: 1,
    marginBottom: 18,
  },
  field: {
    marginBottom: 18,
  },
  reveal: {
    paddingLeft: 12,
    paddingVertical: 8,
  },
  formErrorRow: {
    gap: 6,
    marginBottom: 12,
  },
  submit: {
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
