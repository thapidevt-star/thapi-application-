import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { PinPad } from '@/components/ui/PinPad';
import { KeyboardScroll, Screen } from '@/components/ui/Screen';
import { PasswordPrompt } from '@/components/shared/PasswordPrompt';
import { styles } from './SetPin.styles';
import { useSetPin } from './useSetPin';

export default function SetPinScreen() {
  const {
    stage,
    first,
    pin,
    setPin,
    error,
    passwordOpen,
    setPasswordOpen,
    passwordError,
    setPasswordError,
    submit,
    handleComplete,
    locked,
  } = useSetPin();

  return (
    <Screen>
      <KeyboardScroll contentContainerStyle={styles.content} fill>
        <View style={styles.intro}>
          <AppText variant="caption" tone="muted" uppercase>
            Step 3 of 3
          </AppText>
          <AppText variant="titleLg" style={styles.heading}>
            Set your{'\n'}transaction PIN
          </AppText>
          <AppText variant="body" tone="muted" style={styles.blurb}>
            Set a four-digit PIN to finish setting up your account.
          </AppText>
        </View>

        <PinPad
          value={pin}
          onChange={setPin}
          onComplete={handleComplete}
          title={stage === 'enter' ? 'Choose a PIN' : 'Enter it again'}
          subtitle={
            submit.isPending
              ? 'Saving your PIN...'
              : stage === 'enter'
                ? 'Enter any four digits.'
                : 'Re-enter the same four digits.'
          }
          error={error}
          disabled={locked || submit.isPending}
          style={styles.pad}
        />
      </KeyboardScroll>

      <PasswordPrompt
        open={passwordOpen}
        onClose={() => {
          setPasswordOpen(false);
          setPasswordError(null);
        }}
        onSubmit={(password) => {
          setPasswordError(null);
          submit.mutate({ value: first, password, carried: false });
        }}
        title="Confirm your password"
        subtitle="Your account password authorises the new PIN, so a stolen unlocked phone is not enough to change it."
        submitLabel="Set my PIN"
        error={passwordError}
        loading={submit.isPending}
      />
    </Screen>
  );
}
