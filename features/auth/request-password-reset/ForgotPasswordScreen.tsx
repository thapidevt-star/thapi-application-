import { View } from 'react-native';
import { Controller } from 'react-hook-form';
import { Mail } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { styles } from './ForgotPassword.styles';
import { useForgotPassword } from './useForgotPassword';

export default function ForgotPasswordScreen() {
  const {
    theme,
    params,
    formError,
    control,
    handleSubmit,
    request,
    onSubmit,
  } = useForgotPassword();

  return (
    <Screen>
      <ScreenHeader />

      <KeyboardScroll contentContainerStyle={styles.content} bottomInset={48}>
        <View style={styles.header}>
          <AppText variant="caption" tone="muted" uppercase>
            Step 1 of 3
          </AppText>
          <AppText variant="titleLg" style={styles.heading}>
            Forgot your{'\n'}password?
          </AppText>
          <AppText variant="body" tone="muted" style={styles.blurb}>
            Enter the email address or phone number linked to your account.
          </AppText>
        </View>

        <Controller
          control={control}
          name="identifier"
          render={({ field, fieldState }) => (
            <Input
              label="Email or phone"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              keyboardType="default"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              autoFocus={!params.identifier}
              placeholder="you@example.com or 08012345678"
              leading={({ color, size }) => <Mail size={size} strokeWidth={1.5} color={color} />}
              containerStyle={styles.field}
              onSubmitEditing={() => void handleSubmit(onSubmit)()}
              returnKeyType="send"
            />
          )}
        />

        {formError ? (
          <AppText variant="label" tone="danger" style={styles.formError}>
            {formError}
          </AppText>
        ) : null}

        <Button
          label="Send code"
          size="lg"
          fullWidth
          onPress={handleSubmit(onSubmit)}
          loading={request.isPending}
        />

        <View
          style={[
            styles.notice,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg },
          ]}
        >
          <AppText variant="captionLg" tone="muted" style={styles.noticeText}>
            Resetting your password signs you out everywhere, on every device.
          </AppText>
        </View>
      </KeyboardScroll>
    </Screen>
  );
}
