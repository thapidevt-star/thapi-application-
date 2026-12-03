import { useCallback, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTheme } from '@/hooks/useTheme';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { forgetResetGrant } from '@/lib/passwordReset';
import { formatWait } from '@/utils/date';
import { forgotPasswordSchema, type ForgotPasswordForm } from '@/utils/validate';

export function useForgotPassword() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ identifier?: string }>();

  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: params.identifier ?? '' },
    mode: 'onTouched',
  });

  const request = useMutation({
    mutationFn: (identifier: string) => mockAuth.forgotPassword({ identifier }),
    onSuccess: (_data, identifier) => {
      forgetResetGrant();
      router.push({ pathname: '/(auth)/reset-code', params: { identifier } });
    },
    onError: (error: unknown) => {
      if (!(error instanceof AppError)) {
        setFormError('Could not send a code. Try again.');
        return;
      }

      if (error.status === 429) {
        setFormError(
          error.retryAfter
            ? `Too many requests. Try again in ${formatWait(error.retryAfter)}.`
            : 'Too many requests. Try again later.'
        );
        return;
      }

      setFormError(error.message || 'Could not send a code. Try again.');
    },
  });

  const onSubmit = useCallback(
    (values: ForgotPasswordForm) => {
      setFormError(null);
      request.mutate(values.identifier.replace(/\s/g, ''));
    },
    [request]
  );

  return {
    theme,
    params,
    formError,
    control,
    handleSubmit,
    request,
    onSubmit,
  };
}
