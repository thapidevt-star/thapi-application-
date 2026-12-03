import { MOCK_CODE } from '@/lib/mock/config';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';
import { KeyboardScroll, Screen } from '@/components/ui/Screen';
import { formatCountdown } from '@/utils/date';
import { RESEND_COOLDOWN_SECONDS } from './OnboardingVerification.shared';
import { styles } from './OnboardingVerification.styles';
import { useOnboardingVerification } from './useOnboardingVerification';

const CODE_LENGTH = 6;

export default function OnboardingVerificationScreen() {
  const {
    user,
    code,
    error,
    resendIn,
    send,
    verify,
    handleComplete,
    handleChange,
    canResend,
  } = useOnboardingVerification();

  if (!user) return <Redirect href="/(auth)/login" />;

  return (
    <Screen>
      <KeyboardScroll contentContainerStyle={styles.content} fill>
      <View style={styles.intro}>
        <AppText variant="caption" tone="muted" uppercase>
          Step 2 of 3
        </AppText>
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
