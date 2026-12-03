import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { forgetOnboardingPassword, readOnboardingPassword } from '@/lib/onboardingPassword';
import { useSecureScreen } from '@/hooks/useSecureScreen';
import { useSessionStore } from '@/store/session';
import { formatWait } from '@/utils/date';
import { transactionPinError } from '@/utils/validation/pin';

const LOCKOUT_SECONDS = 30 * 60;

type Stage = 'enter' | 'confirm';

interface SubmitVars {
  value: string;
  password: string;
  carried: boolean;
}

export function useSetPin() {
  const router = useRouter();
  const markPinSet = useSessionStore((state) => state.markPinSet);
  const setUser = useSessionStore((state) => state.setUser);

  useSecureScreen('set-pin');

  const [stage, setStage] = useState<Stage>('enter');
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [lockedFor, setLockedFor] = useState<number | null>(null);

  const restart = useCallback(() => {
    setPin('');
    setFirst('');
    setStage('enter');
    setPasswordOpen(false);
  }, []);

  const submit = useMutation({
    mutationFn: ({ value, password }: SubmitVars) => mockAuth.setPin({ pin: value, password }),
    onSuccess: async () => {
      setPasswordOpen(false);
      forgetOnboardingPassword();

      markPinSet();

      try {
        const user = await mockAuth.me();
        setUser(user);
      } catch {
      }

      router.replace('/(tabs)');
    },
    onError: (mutationError: unknown, variables: SubmitVars) => {
      const report = (message: string) => {
        if (variables.carried) {
          setError(message);
          setPin('');
          return;
        }
        setPasswordError(message);
      };

      if (!(mutationError instanceof AppError)) {
        report('Could not set that PIN. Try again.');
        return;
      }

      if (mutationError.status === 401 || mutationError.code === 'REAUTH_REQUIRED') {
        if (variables.carried) {
          forgetOnboardingPassword();
          setPin('');
          setError(null);
          setPasswordError(null);
          setPasswordOpen(true);
          return;
        }
        setPasswordError('That password is not right.');
        return;
      }

      if (mutationError.status === 423) {
        const seconds = mutationError.retryAfter ?? LOCKOUT_SECONDS;
        setLockedFor(seconds);
        setError(`Locked for ${formatWait(seconds)}.`);
        restart();
        return;
      }

      const pinIssue = mutationError.fieldError('pin');
      if (pinIssue) {
        setError(pinIssue);
        restart();
        return;
      }

      report(mutationError.message);
    },
  });

  const handleComplete = useCallback(
    (value: string) => {
      if (stage === 'enter') {
        const issue = transactionPinError(value);
        if (issue) {
          setError(issue);
          setPin('');
          return;
        }
        setFirst(value);
        setPin('');
        setError(null);
        setStage('confirm');
        return;
      }

      if (value !== first) {
        setError('Those did not match. Start again.');
        restart();
        return;
      }

      setError(null);
      setPasswordError(null);

      const carried = readOnboardingPassword();
      if (carried) {
        submit.mutate({ value: first, password: carried, carried: true });
        return;
      }

      setPasswordOpen(true);
    },
    [first, restart, stage, submit]
  );

  const locked = lockedFor !== null;

  return {
    stage,
    first,
    pin,
    setPin,
    error,
    passwordOpen,
    setPasswordOpen,
    passwordError,
    setPasswordError,
    submit,
    handleComplete,
    locked,
  };
}
