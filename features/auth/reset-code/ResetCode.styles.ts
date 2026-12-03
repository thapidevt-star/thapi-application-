import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
  },
  intro: {
    marginBottom: 36,
  },
  heading: {
    marginTop: 10,
  },
  blurb: {
    marginTop: 12,
    lineHeight: 21,
  },
  otp: {
    marginBottom: 28,
  },
  resend: {
    alignSelf: 'center',
    marginTop: 16,
  },
  restart: {
    alignSelf: 'center',
    marginTop: 4,
  },
});
