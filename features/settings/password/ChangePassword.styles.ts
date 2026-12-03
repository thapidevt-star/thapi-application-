import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    marginBottom: 26,
  },
  warningText: {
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
  submit: {
    marginTop: 12,
  },
});
