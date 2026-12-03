import { StyleSheet } from 'react-native';

const KEY_SIZE = 72;

export const styles = StyleSheet.create({
  title: {
    marginBottom: 6,
  },
  subtitle: {
    marginBottom: 28,
    paddingHorizontal: 24,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    height: 21,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
  },
  errorSlot: {
    minHeight: 24,
    justifyContent: 'center',
    marginTop: 14,
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    rowGap: 12,
    columnGap: '7%',
    width: '100%',
    maxWidth: KEY_SIZE * 3 + 40,
    alignSelf: 'center',
  },
  compactGrid: {
    rowGap: 6,
  },
  key: {
    width: '28%',
    height: KEY_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactKey: {
    height: 48,
  },
  keySpacer: {
    width: '28%',
  },
});
