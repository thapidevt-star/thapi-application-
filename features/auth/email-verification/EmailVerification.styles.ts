import { StyleSheet } from 'react-native';
import { GUTTER } from '@/components/ui/Screen';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 20,
  },
  intro: {
    marginBottom: 36,
  },
  iconWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heading: {
    marginTop: 4,
  },
  blurb: {
    marginTop: 12,
    lineHeight: 21,
  },
  otp: {
    marginBottom: 28,
  },
  verify: {
    marginTop: 8,
  },
  resend: {
    alignSelf: 'center',
    marginTop: 16,
  },
});
