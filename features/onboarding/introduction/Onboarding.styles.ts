import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 8,
  },
  dashes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dash: {
    height: 3,
    borderRadius: 2,
  },
  pager: {
    flex: 1,
  },
  slide: {
    alignItems: 'center',
    paddingBottom: 16,
  },
  shortSlide: {
    flexDirection: 'row',
    minHeight: '100%',
  },
  copy: {
    alignSelf: 'stretch',
    paddingHorizontal: GUTTER,
    paddingTop: 24,
  },
  shortCopy: {
    flex: 1,
    alignSelf: 'center',
    paddingTop: 0,
  },
  body: {
    marginTop: 14,
    maxWidth: 320,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  skip: {
    flex: 1,
  },
  next: {
    flex: 1.4,
  },
});
