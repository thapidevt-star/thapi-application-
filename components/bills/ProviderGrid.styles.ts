import { StyleSheet } from 'react-native';
export const COLUMNS = 4;

export const styles = StyleSheet.create({
  label: {
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
  },
  cell: {
    width: `${100 / COLUMNS}%`,
  },
  provider: {
    alignItems: 'center',
    gap: 7,
  },
  down: {
    opacity: 0.38,
  },
  tile: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    overflow: 'visible',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  tick: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 19,
    height: 19,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    paddingHorizontal: 2,
  },
  toggle: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 18,
  },
  chevronUp: {
    transform: [{ rotate: '180deg' }],
  },
});
