import { useState } from 'react';
import { View } from 'react-native';
import { Controller } from 'react-hook-form';
import { Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { styles } from './Register.styles';
import { RegistrationActions } from './RegistrationActions';
import { useRegister } from './useRegister';

export default function RegisterScreen() {
  const {
    theme,
    router,
    revealed,
    setRevealed,
    formError,
    control,
    handleSubmit,
    register,
    onSubmit,
  } = useRegister();
  const [consent, setConsent] = useState(false);

  return (
    <Screen>
      <ScreenHeader />
      <KeyboardScroll
        contentContainerStyle={styles.content}
        bottomInset={48}
      >
        <AppText variant="titleLg">Create your account</AppText>
        <AppText variant="body" tone="muted" style={styles.subtitle}>
          Create an account to get started with your naira wallet.
        </AppText>

        <View style={styles.nameRow}>
          <Controller
            control={control}
            name="firstName"
            render={({ field, fieldState }) => (
              <Input
                label="First name"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                autoCapitalize="words"
                autoComplete="given-name"
                textContentType="givenName"
                leading={({ color, size }) => <User size={size} strokeWidth={1.5} color={color} />}
                containerStyle={styles.nameField}
              />
            )}
          />
          <Controller
            control={control}
            name="lastName"
            render={({ field, fieldState }) => (
              <Input
                label="Last name"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                autoCapitalize="words"
                autoComplete="family-name"
                textContentType="familyName"
                containerStyle={styles.nameField}
              />
            )}
          />
        </View>

        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <Input
              label="Email"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="you@example.com"
              leading={({ color, size }) => <Mail size={size} strokeWidth={1.5} color={color} />}
              containerStyle={styles.field}
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field, fieldState }) => (
            <Input
              label="Phone"
              value={field.value}
              onChangeText={(text) => field.onChange(text)}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              placeholder="0801 234 5678"
              leading={({ color, size }) => <Phone size={size} strokeWidth={1.5} color={color} />}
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
              hint="At least 12 characters, and nothing from your own details."
              secureTextEntry={!revealed}
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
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

        {formError ? (
          <View style={styles.formErrorRow}>
            <AppText variant="label" tone="danger">
              {formError}
            </AppText>
            <Touchable
              onPress={() => router.replace('/(auth)/login')}
              pressScale={0.96}
              accessibilityLabel="Go to sign in"
              style={styles.footerLink}
            >
              <AppText variant="label" tone="accent">
                Sign in instead
              </AppText>
            </Touchable>
          </View>
        ) : null}

        <RegistrationActions checked={consent} onChange={setConsent} onRead={() => router.push('/settings/legal')}
          onSubmit={handleSubmit(onSubmit)} loading={register.isPending} />

        <View style={styles.footer}>
          <AppText variant="label" tone="muted">
            Already have an account?
          </AppText>
          <Touchable
            onPress={() => router.replace('/(auth)/login')}
            pressScale={0.96}
            accessibilityLabel="Sign in"
            style={styles.footerLink}
          >
            <AppText variant="label" tone="accent">
              Sign in
            </AppText>
          </Touchable>
        </View>
      </KeyboardScroll>
    </Screen>
  );
}
