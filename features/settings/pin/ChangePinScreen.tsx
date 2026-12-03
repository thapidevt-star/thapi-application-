import { AppText } from '@/components/ui/Text';
import { PinPad } from '@/components/ui/PinPad';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { PasswordPrompt } from '@/components/shared/PasswordPrompt';
import { styles } from './ChangePin.styles';
import { useChangePin } from './useChangePin';

export default function ChangePinScreen() {
  const {
    stage,
    nextPin,
    value,
    setValue,
    error,
    passwordOpen,
    setPasswordOpen,
    passwordError,
    setPasswordError,
    lockedFor,
    submit,
    onComplete,
  } = useChangePin();

  return (
    <Screen>
      <ScreenHeader title="Transaction PIN" />

      <KeyboardScroll contentContainerStyle={styles.content} fill>
        <AppText variant="body" tone="muted" style={styles.blurb}>
          Use your account password to change your transaction PIN.
        </AppText>

        <PinPad
          value={value}
          onChange={setValue}
          onComplete={onComplete}
          title={stage === 'enter' ? 'Choose a new PIN' : 'Enter it again'}
          subtitle={
            stage === 'enter'
              ? 'Enter any four digits.'
              : 'Re-enter the same four digits.'
          }
          error={error}
          disabled={submit.isPending || lockedFor !== null}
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
          submit.mutate({ pin: nextPin, password });
        }}
        subtitle="Your account password authorises the new PIN."
        submitLabel="Change my PIN"
        error={passwordError}
        loading={submit.isPending}
      />
    </Screen>
  );
}
