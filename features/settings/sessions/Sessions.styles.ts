import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 18,
  },
  card: {
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
  },
  body: {
    marginTop: 6,
  },
  action: {
    marginTop: 18,
  },
  sheetFooter: {
    gap: 10,
  },
});
