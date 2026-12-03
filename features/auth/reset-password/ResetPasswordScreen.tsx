import { View } from 'react-native';
import { Controller } from 'react-hook-form';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { styles } from './ResetPassword.styles';
import { useResetPassword } from './useResetPassword';

export default function ResetPasswordScreen() {
  const {
    theme,
    revealed,
    setRevealed,
    formError,
    grant,
    restart,
    control,
    handleSubmit,
    submit,
    onSubmit,
  } = useResetPassword();

  const revealToggle = (
    <Touchable
      onPress={() => setRevealed((value) => !value)}
      pressScale={0.9}
      haptic="selection"
      accessibilityLabel={revealed ? 'Hide passwords' : 'Show passwords'}
      style={styles.reveal}
    >
      {revealed ? (
        <EyeOff size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
      ) : (
        <Eye size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
      )}
    </Touchable>
  );

  if (!grant) {
    return (
      <Screen>
        <View />
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardScroll contentContainerStyle={styles.content} bottomInset={48}>
        <View style={styles.header}>
          <AppText variant="caption" tone="muted" uppercase>
            Step 3 of 3
          </AppText>
          <AppText variant="titleLg" style={styles.heading}>
            New{'\n'}password
          </AppText>
          <AppText variant="body" tone="muted" style={styles.blurb}>
            Code confirmed. Pick a password you have not used anywhere else.
          </AppText>
        </View>

        <View
          style={[
            styles.notice,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg },
          ]}
        >
          <ShieldCheck size={18} strokeWidth={1.5} color={theme.colors.positive} />
          <AppText variant="captionLg" tone="muted" style={styles.noticeText}>
            Saving this signs out every device on the account, so anyone who should not be
            there is gone too.
          </AppText>
        </View>

        <Controller
          control={control}
          name="newPassword"
          render={({ field, fieldState }) => (
            <Input
              label="New password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              hint="At least 12 characters, and nothing from your own details."
              secureTextEntry={!revealed}
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              autoFocus
              leading={({ color, size }) => <Lock size={size} strokeWidth={1.5} color={color} />}
              trailing={revealToggle}
              containerStyle={styles.field}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <Input
              label="New password again"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              secureTextEntry={!revealed}
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              leading={({ color, size }) => <Lock size={size} strokeWidth={1.5} color={color} />}
              containerStyle={styles.field}
              onSubmitEditing={() => void handleSubmit(onSubmit)()}
              returnKeyType="done"
            />
          )}
        />

        {formError ? (
          <AppText variant="label" tone="danger" style={styles.formError}>
            {formError}
          </AppText>
        ) : null}

        <Button
          label="Save new password"
          size="lg"
          fullWidth
          onPress={handleSubmit(onSubmit)}
          loading={submit.isPending}
          style={styles.submit}
        />

        <Button
          label="Start over"
          variant="plain"
          size="md"
          onPress={restart}
          style={styles.restart}
        />
      </KeyboardScroll>
    </Screen>
  );
}
