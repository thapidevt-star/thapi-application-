import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  card: {
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  glyph: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  copyAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  list: {
    gap: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  itemBody: {
    flex: 1,
    gap: 3,
  },
  displayText: {
    flex: 1,
  },
  footnote: {
    lineHeight: 16,
  },
});
