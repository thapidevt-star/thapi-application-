import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  reference: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    marginTop: 20,
  },
  referenceBody: {
    flex: 1,
    gap: 3,
  },
  field: {
    marginTop: 22,
    marginBottom: 22,
  },
  note: {
    marginTop: 16,
    lineHeight: 18,
  },
});
