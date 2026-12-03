import { View } from 'react-native';
import { Controller } from 'react-hook-form';
import { AlertTriangle, Eye, EyeOff, Lock } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { styles } from './ChangePassword.styles';
import { useChangePassword } from './useChangePassword';

export default function ChangePasswordScreen() {
  const {
    theme,
    revealed,
    setRevealed,
    control,
    handleSubmit,
    change,
    onSubmit,
  } = useChangePassword();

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

  return (
    <Screen>
      <ScreenHeader title="Password" />

      <KeyboardScroll
        contentContainerStyle={styles.content}
        bottomInset={48}
      >
        <View
          style={[
            styles.warning,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg },
          ]}
        >
          <AlertTriangle size={18} strokeWidth={1.5} color={theme.colors.warning} />
          <AppText variant="captionLg" tone="muted" style={styles.warningText}>
            Changing your password signs you out of every device, including this one. Have
            the new password to hand before you continue.
          </AppText>
        </View>

        <Controller
          control={control}
          name="currentPassword"
          render={({ field, fieldState }) => (
            <Input
              label="Current password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              secureTextEntry={!revealed}
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              leading={({ color, size }) => <Lock size={size} strokeWidth={1.5} color={color} />}
              trailing={revealToggle}
              containerStyle={styles.field}
            />
          )}
        />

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
              leading={({ color, size }) => <Lock size={size} strokeWidth={1.5} color={color} />}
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
            />
          )}
        />

        <Button
          label="Change password"
          size="lg"
          fullWidth
          onPress={handleSubmit(onSubmit)}
          loading={change.isPending}
          style={styles.submit}
        />
      </KeyboardScroll>
    </Screen>
  );
}
