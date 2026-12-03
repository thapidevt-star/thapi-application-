import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTheme } from '@/hooks/useTheme';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { forgetResetGrant, readResetGrant } from '@/lib/passwordReset';
import { useToast } from '@/store/ui';
import { formatWait } from '@/utils/date';
import { personalDataMatch, resetPasswordSchema, type ResetPasswordForm } from '@/utils/validate';

export function useResetPassword() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();

  const [revealed, setRevealed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const grant = useRef(readResetGrant()).current;

  const restart = useCallback(() => {
    forgetResetGrant();
    router.replace('/(auth)/forgot-password');
  }, [router]);

  const redirected = useRef(false);
  useEffect(() => {
    if (grant || redirected.current) return;
    redirected.current = true;
    toast.show({ tone: 'warning', message: 'That reset request expired. Start again.' });
    router.replace('/(auth)/forgot-password');
  }, [grant, router, toast]);

  const { control, handleSubmit, setError, reset } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  const submit = useMutation({
    mutationFn: (values: ResetPasswordForm) => {
      const live = readResetGrant();
      if (!live) {
        throw new AppError({
          status: 401,
          code: 'OTP_EXPIRED',
          message: 'That reset request expired.',
        });
      }

      return mockAuth.resetPassword({
        identifier: live.identifier,
        resetToken: live.resetToken,
        newPassword: values.newPassword,
      });
    },
    onSuccess: () => {
      forgetResetGrant();
      reset();
      toast.show({
        tone: 'success',
        message: 'Password reset. Sign in with the new one.',
        duration: 5000,
      });
      router.replace('/(auth)/login');
    },
    onError: (error: unknown) => {
      if (!(error instanceof AppError)) {
        setFormError('Could not reset the password. Try again.');
        return;
      }

      const fieldMessage = error.fieldError('newPassword');
      if (fieldMessage) {
        setError('newPassword', { message: fieldMessage });
        return;
      }

      if (
        error.code === 'OTP_INVALID' ||
        error.code === 'OTP_EXPIRED' ||
        error.code === 'OTP_ALREADY_USED'
      ) {
        forgetResetGrant();
        toast.show({
          tone: 'danger',
          message: 'That reset request is no longer valid. Ask for a new code.',
        });
        router.replace('/(auth)/forgot-password');
        return;
      }

      if (error.status === 429) {
        setFormError(
          error.retryAfter
            ? `Too many attempts. Try again in ${formatWait(error.retryAfter)}.`
            : 'Too many attempts. Try again shortly.'
        );
        return;
      }

      setFormError(error.message || 'Could not reset the password. Try again.');
    },
  });

  const onSubmit = useCallback(
    (values: ResetPasswordForm) => {
      setFormError(null);

      const identifier = grant?.identifier ?? '';
      const match = personalDataMatch(
        values.newPassword,
        identifier.includes('@') ? { email: identifier } : { phone: identifier }
      );

      if (match) {
        setError('newPassword', {
          message: `This password contains ${match}. Pick something unrelated to your details.`,
        });
        return;
      }

      submit.mutate(values);
    },
    [grant, setError, submit]
  );

  return {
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
  };
}
