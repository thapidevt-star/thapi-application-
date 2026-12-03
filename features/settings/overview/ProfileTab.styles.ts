import { StyleSheet } from 'react-native';
import { GUTTER, TAB_BAR_CLEARANCE } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  scroll: {
    paddingBottom: TAB_BAR_CLEARANCE + 24,
  },
  header: {
    paddingHorizontal: GUTTER,
    paddingTop: 16,
    marginBottom: 24,
  },
  gutter: {
    paddingHorizontal: GUTTER,
    gap: 16,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  identityBody: {
    flex: 1,
    gap: 4,
  },
  identityTier: {
    marginTop: 6,
  },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tierBody: {
    flex: 1,
    gap: 6,
  },
  menu: {
    paddingHorizontal: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
  },
  menuGlyph: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBody: {
    flex: 1,
    gap: 2,
  },
  signOut: {
    marginTop: 8,
  },
  sheetFooter: {
    gap: 10,
  },
});
