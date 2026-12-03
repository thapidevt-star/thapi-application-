import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  statusBlock: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  statusGlyph: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  amount: {
    marginBottom: 8,
  },
  statusBody: {
    marginTop: 10,
    paddingHorizontal: 24,
  },
  pending: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 16,
    marginBottom: 16,
  },
  pendingText: {
    flex: 1,
    lineHeight: 18,
  },
  tokenCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
  },
  tokenBody: {
    flex: 1,
    gap: 4,
  },
  details: {
    paddingHorizontal: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 14,
  },
  rowLabel: {
    gap: 2,
    flexShrink: 1,
  },
  rowValue: {
    textAlign: 'right',
    flexShrink: 1,
  },
  copyable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
});
