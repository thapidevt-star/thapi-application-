import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { haptics } from '@/lib/haptics';
import { useCountdown } from '@/hooks/useCountdown';
import { useSessionStore } from '@/store/session';
import { useToast } from '@/store/ui';
import { formatWait } from '@/utils/date';
import { RESEND_COOLDOWN_SECONDS } from './OnboardingVerification.shared';

export function useOnboardingVerification() {
  const router = useRouter();
  const toast = useToast();
  const user = useSessionStore((state) => state.user);
  const setUser = useSessionStore((state) => state.setUser);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState<string | null>(null);
  const sentOnMount = useRef(false);

  const resendIn = useCountdown(resendAt);

  const toPin = useCallback(() => {
    router.replace('/(auth)/set-pin');
  }, [router]);

  const send = useMutation({
    mutationFn: () => mockAuth.sendEmailOtp(),
    onSuccess: () => {
      setResendAt(new Date(Date.now() + RESEND_COOLDOWN_SECONDS * 1000).toISOString());
    },
    onError: (mutationError: unknown) => {
      if (mutationError instanceof AppError && mutationError.status === 409) {
        void mockAuth.me().then(setUser).catch(() => {});
        toPin();
        return;
      }

      if (mutationError instanceof AppError && mutationError.status === 429) {
        const seconds = mutationError.retryAfter ?? RESEND_COOLDOWN_SECONDS;
        setResendAt(new Date(Date.now() + seconds * 1000).toISOString());
        toast.show({
          tone: 'warning',
          message: `Too many codes sent. Wait ${formatWait(seconds)}, or enter the last one you got.`,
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

  useEffect(() => {
    if (sentOnMount.current) return;

    if (!user) return;

    sentOnMount.current = true;

    if (user.emailVerified) {
      toPin();
      return;
    }

    send.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const verify = useMutation({
    mutationFn: (value: string) => mockAuth.verifyEmailOtp(value),
    onSuccess: (result) => {
      haptics.success();
      setUser(result.user);
      toast.show({ tone: 'success', message: 'Email verified.' });
      toPin();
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

  const canResend = !send.isPending && (resendIn === null || resendIn <= 0);

  return {
    user,
    code,
    error,
    resendIn,
    send,
    verify,
    handleComplete,
    handleChange,
    canResend,
  };
}
