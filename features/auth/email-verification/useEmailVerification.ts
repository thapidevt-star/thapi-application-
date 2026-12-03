import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { haptics } from '@/lib/haptics';
import { useCountdown } from '@/hooks/useCountdown';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { useSessionStore } from '@/store/session';
import { useToast } from '@/store/ui';
import { formatWait } from '@/utils/date';
import { RESEND_COOLDOWN_SECONDS } from './EmailVerification.shared';

export function useEmailVerification() {
  const router = useRouter();
  const theme = useTheme();
  const toast = useToast();
  const { user } = useSession();
  const setUser = useSessionStore((state) => state.setUser);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState<string | null>(null);
  const sentOnMount = useRef(false);

  const resendIn = useCountdown(resendAt);

  const back = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }, [router]);

  const send = useMutation({
    mutationFn: () => mockAuth.sendEmailOtp(),
    onSuccess: () => {
      setResendAt(new Date(Date.now() + RESEND_COOLDOWN_SECONDS * 1000).toISOString());
      toast.show({ tone: 'success', message: `Code sent to ${user?.email ?? 'your email'}.` });
    },
    onError: (mutationError: unknown) => {
      if (mutationError instanceof AppError && mutationError.status === 409) {
        toast.show({ tone: 'success', message: 'Your email is already verified.' });
        void mockAuth.me().then(setUser).catch(() => {});
        back();
        return;
      }

      if (mutationError instanceof AppError && mutationError.status === 429) {
        const seconds = mutationError.retryAfter ?? RESEND_COOLDOWN_SECONDS;
        setResendAt(new Date(Date.now() + seconds * 1000).toISOString());
        toast.show({
          tone: 'warning',
          message: `Too many codes sent. Wait ${formatWait(seconds)} and try again.`,
        });
        return;
      }

      toast.show({
        tone: 'danger',
        message: mutationError instanceof AppError ? mutationError.message : 'Could not send a code.',
      });
    },
  });

  useEffect(() => {
    if (sentOnMount.current) return;
    if (user && user.emailVerified) return;
    sentOnMount.current = true;
    send.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.emailVerified]);

  const verify = useMutation({
    mutationFn: (value: string) => mockAuth.verifyEmailOtp(value),
    onSuccess: (result) => {
      haptics.success();
      setUser(result.user);
      toast.show({ tone: 'success', message: 'Email verified.' });
      back();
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
    theme,
    user,
    code,
    error,
    resendIn,
    back,
    send,
    verify,
    handleComplete,
    handleChange,
    canResend,
  };
}
