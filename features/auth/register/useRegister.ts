import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTheme } from '@/hooks/useTheme';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { KV_KEYS, kv } from '@/lib/kv';
import { rememberOnboardingPassword } from '@/lib/onboardingPassword';
import { useSessionStore } from '@/store/session';
import { registerSchema, type RegisterForm } from '@/utils/validate';

export function useRegister() {
  const theme = useTheme();
  const router = useRouter();
  const adopt = useSessionStore((state) => state.adopt);

  const [revealed, setRevealed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, setError } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', password: '' },
    mode: 'onTouched',
  });

  const register = useMutation({
    mutationFn: (values: RegisterForm) =>
      mockAuth.register({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone.replace(/\s/g, ''),
        password: values.password,
      }),
    onSuccess: async (session, values) => {
      kv.set(KV_KEYS.onboardingSeen, 'true');
      await adopt(session);

      rememberOnboardingPassword(values.password);

      router.replace('/(auth)/verify');
    },
    onError: (error: unknown) => {
      if (error instanceof AppError && error.status === 409) {
        setFormError('That email or phone is already registered.');
        return;
      }

      if (error instanceof AppError && error.errors.length > 0) {
        for (const fieldError of error.errors) {
          if (
            fieldError.field &&
            fieldError.message &&
            ['firstName', 'lastName', 'email', 'phone', 'password'].includes(fieldError.field)
          ) {
            setError(fieldError.field as keyof RegisterForm, { message: fieldError.message });
          }
        }
        return;
      }

      setFormError(error instanceof AppError ? error.message : 'Could not create the account.');
    },
  });

  const onSubmit = useCallback(
    (values: RegisterForm) => {
      setFormError(null);
      register.mutate(values);
    },
    [register]
  );

  return {
    theme,
    router,
    revealed,
    setRevealed,
    formError,
    control,
    handleSubmit,
    register,
    onSubmit,
  };
}
