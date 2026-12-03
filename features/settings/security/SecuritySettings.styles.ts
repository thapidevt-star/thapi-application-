import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 48,
  },
  card: {
    paddingHorizontal: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  compromised: {
    marginTop: 20,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
  },
  compromisedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compromisedBody: {
    marginTop: 10,
  },
  compromisedAction: {
    marginTop: 18,
  },
  tips: {
    marginTop: 26,
    gap: 12,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tipText: {
    flex: 1,
    lineHeight: 18,
  },
  sheetFooter: {
    gap: 10,
  },
});
