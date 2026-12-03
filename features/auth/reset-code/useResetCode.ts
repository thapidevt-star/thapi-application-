import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useCountdown } from '@/hooks/useCountdown';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { haptics } from '@/lib/haptics';
import { rememberResetGrant } from '@/lib/passwordReset';
import { useToast } from '@/store/ui';
import { formatWait } from '@/utils/date';
import { RESEND_COOLDOWN_SECONDS } from './ResetCode.shared';

export function useResetCode() {
  const router = useRouter();
  const toast = useToast();
  const params = useLocalSearchParams<{ identifier?: string }>();
  const identifier = params.identifier ?? '';

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState<string | null>(() =>
    new Date(Date.now() + RESEND_COOLDOWN_SECONDS * 1000).toISOString()
  );

  const resendIn = useCountdown(resendAt);

  const restart = useCallback(() => {
    router.replace('/(auth)/forgot-password');
  }, [router]);

  useEffect(() => {
    if (!identifier) restart();
  }, [identifier, restart]);

  const resend = useMutation({
    mutationFn: () => mockAuth.forgotPassword({ identifier }),
    onSuccess: () => {
      setCode('');
      setError(null);
      setResendAt(new Date(Date.now() + RESEND_COOLDOWN_SECONDS * 1000).toISOString());
      toast.show({ tone: 'success', message: 'A new code is on its way.' });
    },
    onError: (mutationError: unknown) => {
      if (mutationError instanceof AppError && mutationError.status === 429) {
        const seconds = mutationError.retryAfter ?? RESEND_COOLDOWN_SECONDS;
        setResendAt(new Date(Date.now() + seconds * 1000).toISOString());
        toast.show({
          tone: 'warning',
          message: `Too many codes requested. Wait ${formatWait(seconds)}, or enter the last one you got.`,
        });
        return;
      }

      toast.show({
        tone: 'danger',
        message:
          mutationError instanceof AppError ? mutationError.message : 'Could not send a code.',
      });
    },
  });

  const verify = useMutation({
    mutationFn: (value: string) => mockAuth.verifyPasswordReset({ identifier, code: value }),
    onSuccess: (grant) => {
      haptics.success();
      rememberResetGrant(identifier, grant.resetToken);
      router.replace('/(auth)/reset-password');
    },
    onError: (mutationError: unknown) => {
      haptics.error();
      setCode('');

      if (!(mutationError instanceof AppError)) {
        setError('That did not go through. Try again.');
        return;
      }

      switch (mutationError.code) {
        case 'OTP_INVALID':
          setError('That code is not right.');
          return;
        case 'OTP_EXPIRED':
          setError('That code expired. Send a new one.');
          return;
        case 'OTP_ALREADY_USED':
          setError('That code was already used. Send a new one.');
          return;
        case 'RATE_LIMITED': {
          const seconds = mutationError.retryAfter;
          setError(
            seconds
              ? `Too many wrong tries. Send a new code in ${formatWait(seconds)}.`
              : 'Too many wrong tries. Send a new code.'
          );
          return;
        }
        default:
          setError(mutationError.message);
      }
    },
  });

  const handleComplete = useCallback(
    (value: string) => {
      setError(null);
      verify.mutate(value);
    },
    [verify]
  );

  const handleChange = useCallback((next: string) => {
    setCode(next);
    setError(null);
  }, []);

  const canResend = !resend.isPending && (resendIn === null || resendIn <= 0);

  return {
    identifier,
    code,
    error,
    resendIn,
    restart,
    resend,
    verify,
    handleComplete,
    handleChange,
    canResend,
  };
}
