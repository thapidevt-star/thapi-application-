import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  header: {
    paddingHorizontal: GUTTER,
    paddingTop: 16,
  },
  title: {
    marginBottom: 20,
  },
  balanceCard: {
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  balanceSkeleton: {
    gap: 12,
  },
  available: {
    marginTop: 6,
  },
  columns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  column: {
    gap: 4,
    flex: 1,
  },
  locked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  lockedBody: {
    flex: 1,
    gap: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 16,
  },
  action: {
    flex: 1,
    paddingHorizontal: 8,
  },
  filters: {
    marginVertical: 26,
  },
});
