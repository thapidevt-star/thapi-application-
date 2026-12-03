import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Eye, EyeOff, Lock } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Sheet } from '@/components/ui/Sheet';
import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';

export interface PasswordPromptProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (password: string) => void;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  error?: string | null;
  loading?: boolean;
}

export function PasswordPrompt({
  open,
  onClose,
  onSubmit,
  title = 'Confirm your password',
  subtitle = 'Your password authorises this change.',
  submitLabel = 'Confirm',
  error,
  loading = false,
}: PasswordPromptProps) {
  const theme = useTheme();
  const [password, setPassword] = useState('');
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!open) {
      setPassword('');
      setRevealed(false);
    }
  }, [open]);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      dismissible={!loading}
      footer={
        <Button
          label={submitLabel}
          size="lg"
          fullWidth
          loading={loading}
          disabled={password.length === 0}
          onPress={() => onSubmit(password)}
        />
      }
    >
      <View style={styles.body}>
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!revealed}
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          error={error ?? undefined}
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
        />

        <AppText variant="captionLg" tone="muted" style={styles.note}>
          Thapi will never ask for this by phone, email or chat.
        </AppText>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingBottom: 4,
  },
  reveal: {
    paddingLeft: 12,
    paddingVertical: 8,
  },
  note: {
    marginTop: 14,
  },
});
