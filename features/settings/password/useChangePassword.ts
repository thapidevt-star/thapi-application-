import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import type { z } from 'zod';
import { useTheme } from '@/hooks/useTheme';
import { useSession } from '@/hooks/useSession';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { useSessionStore } from '@/store/session';
import { useToast } from '@/store/ui';
import { changePasswordSchema, personalDataMatch } from '@/utils/validate';

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export function useChangePassword() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { user } = useSession();
  const signOut = useSessionStore((state) => state.signOut);
  const [revealed, setRevealed] = useState(false);

  const { control, handleSubmit, setError } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  const change = useMutation({
    mutationFn: (values: ChangePasswordForm) =>
      mockAuth.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: async () => {
      toast.show({
        tone: 'success',
        message: 'Password changed. Sign in again with the new one.',
        duration: 5000,
      });
      await signOut();
      router.replace('/(auth)/login');
    },
    onError: (error: unknown) => {
      if (error instanceof AppError && error.status === 401) {
        setError('currentPassword', { message: 'That is not your current password.' });
        return;
      }
      toast.show({
        tone: 'danger',
        message: error instanceof AppError ? error.message : 'Could not change the password.',
      });
    },
  });

  const onSubmit = useCallback(
    (values: ChangePasswordForm) => {
      const match = personalDataMatch(values.newPassword, {
        firstName: user?.firstName,
        lastName: user?.lastName,
        email: user?.email,
        phone: user?.phone,
      });

      if (match) {
        setError('newPassword', {
          message: `This password contains ${match}. Pick something unrelated to your details.`,
        });
        return;
      }

      change.mutate(values);
    },
    [change, setError, user]
  );

  return {
    theme,
    revealed,
    setRevealed,
    control,
    handleSubmit,
    change,
    onSubmit,
  };
}
