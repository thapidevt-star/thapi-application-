import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  list: {
    paddingHorizontal: GUTTER,
    paddingTop: 8,
    paddingBottom: 40,
  },
  stateWrap: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    gap: 12,
  },
  markAll: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  glyph: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  separator: {
    height: 8,
  },
});
