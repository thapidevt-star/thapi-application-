import { MOCK_CODE } from '@/lib/mock/config';
import { View } from 'react-native';
import { MailCheck } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { formatCountdown } from '@/utils/date';
import { RESEND_COOLDOWN_SECONDS } from './EmailVerification.shared';
import { styles } from './EmailVerification.styles';
import { useEmailVerification } from './useEmailVerification';

const CODE_LENGTH = 6;

export default function EmailVerificationScreen() {
  const {
    theme,
    user,
    code,
    error,
    resendIn,
    back,
    send,
    verify,
    handleComplete,
    handleChange,
    canResend,
  } = useEmailVerification();

  if (user?.emailVerified) {
    return (
      <Screen>
        <ScreenHeader title="Verify email" />
        <View style={styles.content}>
          <View style={styles.intro}>
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill },
              ]}
            >
              <MailCheck size={22} strokeWidth={1.5} color={theme.colors.positive} />
            </View>
            <AppText variant="titleLg" style={styles.heading}>
              Already verified
            </AppText>
            <AppText variant="body" tone="muted" style={styles.blurb}>
              {user.email} is already verified. There is nothing left to do here.
            </AppText>
          </View>
          <Button label="Done" size="lg" fullWidth onPress={back} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Verify email" />
      <KeyboardScroll contentContainerStyle={styles.content} fill>
      <View style={styles.intro}>
        <AppText variant="titleLg" style={styles.heading}>
          Enter your code
        </AppText>
        <AppText variant="body" tone="muted" style={styles.blurb}>
          Enter {MOCK_CODE} to verify {user?.email ?? 'your email address'}.
        </AppText>
      </View>

      <OtpInput
        value={code}
        onChange={handleChange}
        onComplete={handleComplete}
        length={CODE_LENGTH}
        error={error}
        disabled={verify.isPending}
        style={styles.otp}
      />

      <Button
        label="Verify"
        size="lg"
        fullWidth
        onPress={() => handleComplete(code)}
        loading={verify.isPending}
        disabled={code.length !== CODE_LENGTH}
        style={styles.verify}
      />

      <Button
        label={
          canResend
            ? 'Resend code'
            : `Resend in ${formatCountdown(resendIn ?? RESEND_COOLDOWN_SECONDS)}`
        }
        variant="plain"
        size="md"
        onPress={() => send.mutate()}
        disabled={!canResend}
        loading={send.isPending}
        style={styles.resend}
      />
      </KeyboardScroll>
    </Screen>
  );
}
