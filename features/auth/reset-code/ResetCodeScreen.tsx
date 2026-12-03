import { MOCK_CODE } from '@/lib/mock/config';
import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { formatCountdown } from '@/utils/date';
import { RESEND_COOLDOWN_SECONDS } from './ResetCode.shared';
import { styles } from './ResetCode.styles';
import { useResetCode } from './useResetCode';

const CODE_LENGTH = 6;

export default function ResetCodeScreen() {
  const {
    identifier,
    code,
    error,
    resendIn,
    restart,
    resend,
    verify,
    handleComplete,
    handleChange,
    canResend,
  } = useResetCode();

  return (
    <Screen>
      <ScreenHeader />

      <KeyboardScroll contentContainerStyle={styles.content} fill>
        <View style={styles.intro}>
          <AppText variant="caption" tone="muted" uppercase>
            Step 2 of 3
          </AppText>
          <AppText variant="titleLg" style={styles.heading}>
            Enter your code
          </AppText>
          <AppText variant="body" tone="muted" style={styles.blurb}>
            Enter {MOCK_CODE} to reset the password for {identifier}.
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
          label="Continue"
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
          onPress={() => resend.mutate()}
          disabled={!canResend}
          loading={resend.isPending}
          style={styles.resend}
        />

        <Button
          label="Use a different email or phone"
          variant="plain"
          size="md"
          onPress={restart}
          style={styles.restart}
        />
      </KeyboardScroll>
    </Screen>
  );
}
