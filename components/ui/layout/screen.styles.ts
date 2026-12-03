import { StyleSheet } from 'react-native';
import { GUTTER } from './screenMetrics';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  flex: {
    flex: 1,
  },
  grow: {
    flexGrow: 1,
  },
  keyboardFooter: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: GUTTER,
    paddingVertical: 12,
    gap: 12,
  },
  circleButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    gap: 2,
  },
  headerTitleCentered: {
    alignItems: 'center',
  },
  headerRight: {
    minWidth: 40,
    alignItems: 'flex-end',
  },
});
