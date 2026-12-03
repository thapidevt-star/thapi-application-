import { StyleSheet } from 'react-native';
import { GUTTER, TAB_BAR_CLEARANCE } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  scroll: {
    paddingBottom: TAB_BAR_CLEARANCE + 24,
  },
  header: {
    paddingHorizontal: GUTTER,
    paddingTop: 16,
  },
  subtitle: {
    marginTop: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingHorizontal: GUTTER,
    marginTop: 28,
  },
  tile: {
    width: '47%',
    flexGrow: 1,
    minHeight: 148,
    padding: 20,
    justifyContent: 'space-between',
    borderWidth: StyleSheet.hairlineWidth,
  },
  tileGlyph: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBody: {
    gap: 4,
    marginTop: 18,
  },
  recentHeader: {
    paddingHorizontal: GUTTER,
    marginTop: 36,
    marginBottom: 14,
  },
  gutter: {
  },
  recentStrip: {
    paddingHorizontal: GUTTER,
    gap: 16,
  },
  recentItem: {
    alignItems: 'center',
    gap: 8,
    width: 68,
  },
  recentLabel: {
    textAlign: 'center',
  },
});
