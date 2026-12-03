import { View } from 'react-native';
import { Controller } from 'react-hook-form';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { styles } from './Login.styles';
import { useLogin } from './useLogin';

export default function LoginScreen() {
  const {
    theme,
    router,
    revealed,
    setRevealed,
    formError,
    control,
    handleSubmit,
    formState,
    login,
    toForgotPassword,
    onSubmit,
    openDemo,
  } = useLogin();

  return (
    <Screen>
      <KeyboardScroll
        contentContainerStyle={styles.content}
        bottomInset={48}
      >
        <View style={styles.header}>
          <AppText variant="titleLg">Sign in</AppText>
          <AppText variant="body" tone="muted" style={styles.subtitle}>
            Welcome back.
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
              placeholder="you@example.com or 08012345678"
              leading={({ color, size }) => <Mail size={size} strokeWidth={1.5} color={color} />}
              containerStyle={styles.field}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <Input
              label="Password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              secureTextEntry={!revealed}
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              placeholder="Your password"
              leading={({ color, size }) => <Lock size={size} strokeWidth={1.5} color={color} />}
              trailing={
                <Touchable
                  onPress={() => setRevealed((value) => !value)}
                  pressScale={0.9}
                  haptic="selection"
                  accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
                  style={styles.reveal}
                >
                  {revealed ? (
                    <EyeOff size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
                  ) : (
                    <Eye size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
                  )}
                </Touchable>
              }
              containerStyle={styles.field}
            />
          )}
        />

        <Touchable
          onPress={toForgotPassword}
          pressScale={0.96}
          accessibilityLabel="Forgot your password"
          style={styles.forgot}
        >
          <AppText variant="label" tone="accent">
            Forgot password?
          </AppText>
        </Touchable>

        {formError ? (
          <AppText variant="label" tone="danger" style={styles.formError}>
            {formError}
          </AppText>
        ) : null}

        <Button
          label="Sign in"
          size="lg"
          fullWidth
          onPress={handleSubmit(onSubmit)}
          loading={login.isPending}
          disabled={formState.isSubmitting}
          style={styles.submit}
        />

        <Button
          label="Continue as guest"
          variant="surface"
          size="lg"
          fullWidth
          onPress={openDemo}
          style={styles.demo}
          accessibilityHint="Open the dashboard without signing in"
        />
        <View style={styles.footer}>
          <AppText variant="label" tone="muted">
            New to Thapi?
          </AppText>
          <Touchable
            onPress={() => router.push('/(auth)/register')}
            pressScale={0.96}
            accessibilityLabel="Create an account"
            style={styles.footerLink}
          >
            <AppText variant="label" tone="accent">
              Create an account
            </AppText>
          </Touchable>
        </View>
      </KeyboardScroll>
    </Screen>
  );
}
