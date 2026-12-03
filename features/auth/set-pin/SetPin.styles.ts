import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 20,
  },
  intro: {
    marginBottom: 28,
  },
  heading: {
    marginTop: 10,
  },
  blurb: {
    marginTop: 12,
  },
  pad: {
    flex: 1,
    justifyContent: 'center',
  },
});
