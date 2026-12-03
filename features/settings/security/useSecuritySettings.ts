import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import * as LocalAuthentication from 'expo-local-authentication';
import { isAppLockEnabled, setAppLockEnabled } from '@/components/shared/AppLockGate';
import { useTheme } from '@/hooks/useTheme';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { useSessionStore } from '@/store/session';
import { useToast } from '@/store/ui';

export function useSecuritySettings() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const signOut = useSessionStore((state) => state.signOut);

  const [appLock, setAppLock] = useState(isAppLockEnabled);
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);

  const toggleAppLock = useCallback(
    async (next: boolean) => {
      if (!next) {
        setAppLockEnabled(false);
        setAppLock(false);
        return;
      }

      const [hasHardware, enrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);

      if (!hasHardware || !enrolled) {
        toast.show({
          tone: 'warning',
          message: 'Set up a fingerprint or face unlock on your device first.',
        });
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Turn on app lock',
        cancelLabel: 'Cancel',
      });

      if (!result.success) {
        toast.show({ tone: 'warning', message: 'App lock was not turned on.' });
        return;
      }

      setAppLockEnabled(true);
      setAppLock(true);
      toast.show({ tone: 'success', message: 'App lock is on. Thapi will ask on every launch.' });
    },
    [toast]
  );

  const logoutAll = useMutation({
    mutationFn: () => mockAuth.logoutAll(),
    onSuccess: async () => {
      setLogoutAllOpen(false);
      await signOut();
      router.replace('/(auth)/login');
    },
    onError: (error: unknown) =>
      toast.show({
        tone: 'danger',
        message: error instanceof AppError ? error.message : 'Could not sign out everywhere.',
      }),
  });

  return {
    theme,
    router,
    appLock,
    logoutAllOpen,
    setLogoutAllOpen,
    toggleAppLock,
    logoutAll,
  };
}
