import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 16,
    paddingBottom: 40,
  },
  skeleton: {
    gap: 28,
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  rings: {
    flexDirection: 'row',
    gap: 20,
    paddingVertical: 8,
  },
  resetNote: {
    marginTop: 22,
    marginBottom: 24,
    paddingHorizontal: 4,
    lineHeight: 18,
  },
  locked: {
    padding: 18,
    marginBottom: 26,
    borderWidth: StyleSheet.hairlineWidth,
  },
  lockedHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  lockedBody: {
    marginTop: 8,
  },
  lockedFigures: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 16,
  },
  lockedFigure: {
    gap: 3,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  table: {
    marginBottom: 12,
  },
  balanceNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 4,
  },
  ladder: {
    marginTop: 34,
  },
  ladderBody: {
    marginTop: 6,
    marginBottom: 16,
  },
  rung: {
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  rungHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rungNeeds: {
    marginTop: 4,
  },
  upgrade: {
    marginTop: 12,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
  },
  upgradeBody: {
    marginTop: 6,
  },
  upgradeAction: {
    marginTop: 16,
  },
});
