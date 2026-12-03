import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { useSessionStore } from '@/store/session';
import { useToast } from '@/store/ui';

export function useSessions() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const signOut = useSessionStore((state) => state.signOut);
  const { user } = useSession();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const logoutAll = useMutation({
    mutationFn: () => mockAuth.logoutAll(),
    onSuccess: async () => {
      setConfirmOpen(false);
      await signOut();
      router.replace('/(auth)/login');
    },
    onError: (error: unknown) =>
      toast.show({
        tone: 'danger',
        message: error instanceof AppError ? error.message : 'Could not sign out everywhere.',
      }),
  });

  return { theme, user, confirmOpen, setConfirmOpen, logoutAll };
}
