import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { onboardingRoute } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { rememberOnboardingPassword } from '@/lib/onboardingPassword';
import { useSessionStore } from '@/store/session';
import { formatWait } from '@/utils/date';
import { loginSchema, type LoginForm } from '@/utils/validate';

const GENERIC_CREDENTIAL_ERROR = 'Those details are not correct.';

const MIN_SUBMIT_MS = 600;

export function useLogin() {
  const theme = useTheme();
  const router = useRouter();
  const adopt = useSessionStore((state) => state.adopt);
  const enterDemo = useSessionStore((state) => state.enterDemo);
  const [revealed, setRevealed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState, getValues } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
    mode: 'onTouched',
  });

  const login = useMutation({
    mutationFn: async (values: LoginForm) => {
      const startedAt = Date.now();
      try {
        return await mockAuth.login({
          identifier: values.identifier.replace(/\s/g, ''),
          password: values.password,
        });
      } finally {
        const elapsed = Date.now() - startedAt;
        if (elapsed < MIN_SUBMIT_MS) {
          await new Promise((resolve) => setTimeout(resolve, MIN_SUBMIT_MS - elapsed));
        }
      }
    },
    onSuccess: async (session, values) => {
      await adopt(session);

      if (!session.user.hasPin) {
        rememberOnboardingPassword(values.password);
      }

      router.replace(onboardingRoute(session.user));
    },
    onError: (error: unknown) => {
      if (!(error instanceof AppError)) {
        setFormError('Could not sign in. Try again.');
        return;
      }

      if (error.status === 423) {
        setFormError(
          error.retryAfter
            ? `Too many failed attempts. Try again in ${formatWait(error.retryAfter)}.`
            : 'Too many failed attempts. Try again shortly.'
        );
        return;
      }

      if (error.status === 429) {
        setFormError(
          error.retryAfter
            ? `Too many sign-in attempts. Try again in ${formatWait(error.retryAfter)}.`
            : 'Too many sign-in attempts. Wait a moment and try again.'
        );
        return;
      }

      if (error.status === 401) {
        setFormError(GENERIC_CREDENTIAL_ERROR);
        return;
      }

      setFormError(error.message || 'Could not sign in. Try again.');
    },
  });

  const toForgotPassword = useCallback(() => {
    const identifier = getValues('identifier').trim();
    router.push({
      pathname: '/(auth)/forgot-password',
      params: identifier ? { identifier } : undefined,
    });
  }, [getValues, router]);

  const onSubmit = useCallback(
    (values: LoginForm) => {
      setFormError(null);
      login.mutate(values);
    },
    [login]
  );

  const openDemo = useCallback(() => {
    if (enterDemo()) router.replace('/(tabs)');
  }, [enterDemo, router]);

  return {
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
  };
}
