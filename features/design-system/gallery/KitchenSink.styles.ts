import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
  },
  section: {
    marginTop: 34,
  },
  sectionTitle: {
    marginBottom: 14,
  },
  sectionBody: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  gap: {
    marginTop: 8,
  },
  centred: {
    alignItems: 'center',
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  swatch: {
    alignItems: 'center',
    gap: 6,
    width: 64,
  },
  swatchChip: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
