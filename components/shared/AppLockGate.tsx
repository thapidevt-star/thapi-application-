import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Fingerprint, Lock } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { useTheme } from '@/hooks/useTheme';
import { KV_KEYS, kv } from '@/lib/kv';
import { safeAsync } from '@/lib/native';
import { useSessionStore } from '@/store/session';
import { useUiStore } from '@/store/ui';

export function isAppLockEnabled(): boolean {
  return kv.get(KV_KEYS.appLockEnabled) === 'true';
}

export function setAppLockEnabled(enabled: boolean): void {
  kv.set(KV_KEYS.appLockEnabled, enabled ? 'true' : 'false');
}

export function AppLockGate({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const status = useSessionStore((state) => state.status);
  const unlocked = useUiStore((state) => state.appUnlocked);
  const setUnlocked = useUiStore((state) => state.setAppUnlocked);
  const [failed, setFailed] = useState(false);
  const [required, setRequired] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function decide() {
      if (status !== 'signedIn' || !isAppLockEnabled()) {
        if (!cancelled) {
          setRequired(false);
          setUnlocked(true);
        }
        return;
      }

      const [hasHardware, enrolled] = await safeAsync(
        'expo-local-authentication',
        () =>
          Promise.all([
            LocalAuthentication.hasHardwareAsync(),
            LocalAuthentication.isEnrolledAsync(),
          ]),
        [false, false] as [boolean, boolean]
      );

      if (!hasHardware || !enrolled) {
        if (!cancelled) {
          setRequired(false);
          setUnlocked(true);
        }
        return;
      }

      if (!cancelled) setRequired(true);
    }

    void decide();
    return () => {
      cancelled = true;
    };
  }, [setUnlocked, status]);

  const authenticate = useCallback(async () => {
    setFailed(false);
    const result = await safeAsync(
      'expo-local-authentication',
      () =>
        LocalAuthentication.authenticateAsync({
          promptMessage: 'Unlock Thapi',
          cancelLabel: 'Cancel',
          disableDeviceFallback: false,
        }),
      { success: true } as LocalAuthentication.LocalAuthenticationResult
    );
    if (result.success) setUnlocked(true);
    else setFailed(true);
  }, [setUnlocked]);

  useEffect(() => {
    if (required === true && !unlocked) void authenticate();
  }, [authenticate, required, unlocked]);

  if (required !== true || unlocked) return <>{children}</>;

  return (
    <Screen>
      <View style={styles.container}>
        <View
          style={[
            styles.glyph,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill },
          ]}
        >
          <Lock size={28} strokeWidth={1.5} color={theme.colors.accent} />
        </View>
        <AppText variant="titleLg" center>
          Thapi is locked
        </AppText>
        <AppText variant="body" tone="muted" center style={styles.body}>
          {failed
            ? 'That did not unlock. Try again, or use your device passcode.'
            : 'Unlock with your fingerprint or face to continue.'}
        </AppText>
        <Button
          label="Unlock"
          onPress={authenticate}
          icon={({ color, size }) => <Fingerprint size={size} strokeWidth={1.5} color={color} />}
          style={styles.action}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 8,
  },
  glyph: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  body: {
    marginBottom: 12,
  },
  action: {
    marginTop: 12,
  },
});
