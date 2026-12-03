import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 22,
  },
  identityBody: {
    flex: 1,
    gap: 8,
  },
  identityTier: {
    alignSelf: 'flex-start',
  },
  card: {
    paddingHorizontal: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  verifyLink: {
    alignSelf: 'flex-start',
    paddingBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 16,
  },
  rowValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  note: {
    marginTop: 14,
    lineHeight: 18,
  },
  section: {
    marginTop: 34,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionBody: {
    marginTop: 10,
    marginBottom: 20,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  field: {
    marginBottom: 18,
  },
  save: {
    marginTop: 6,
  },
});
