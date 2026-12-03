import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { mockAuth } from '@/lib/mock/auth';
import { AppError } from '@/lib/errors';
import { useSecureScreen } from '@/hooks/useSecureScreen';
import { useSessionStore } from '@/store/session';
import { useToast } from '@/store/ui';
import { formatWait } from '@/utils/date';
import { transactionPinError } from '@/utils/validation/pin';

type Stage = 'enter' | 'confirm';

export function useChangePin() {
  const router = useRouter();
  const toast = useToast();
  const markPinSet = useSessionStore((state) => state.markPinSet);

  useSecureScreen('change-pin');

  const [stage, setStage] = useState<Stage>('enter');
  const [nextPin, setNextPin] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [lockedFor, setLockedFor] = useState<number | null>(null);

  const restart = useCallback(() => {
    setValue('');
    setNextPin('');
    setStage('enter');
    setPasswordOpen(false);
  }, []);

  const submit = useMutation({
    mutationFn: ({ pin, password }: { pin: string; password: string }) =>
      mockAuth.setPin({ pin, password }),
    onSuccess: () => {
      markPinSet();
      setPasswordOpen(false);
      toast.show({ tone: 'success', message: 'PIN changed.' });
      router.back();
    },
    onError: (mutationError: unknown) => {
      if (!(mutationError instanceof AppError)) {
        setPasswordError('Could not change the PIN.');
        return;
      }

      if (mutationError.status === 401 || mutationError.code === 'REAUTH_REQUIRED') {
        setPasswordError('That password is not right.');
        return;
      }

      if (mutationError.status === 423) {
        const seconds = mutationError.retryAfter ?? 30 * 60;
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

      setPasswordError(mutationError.message);
    },
  });

  const onComplete = useCallback(
    (entered: string) => {
      if (stage === 'enter') {
        const issue = transactionPinError(entered);
        if (issue) {
          setError(issue);
          setValue('');
          return;
        }
        setNextPin(entered);
        setValue('');
        setError(null);
        setStage('confirm');
        return;
      }

      if (entered !== nextPin) {
        setError('Those did not match. Start again.');
        restart();
        return;
      }

      setError(null);
      setPasswordError(null);
      setPasswordOpen(true);
    },
    [nextPin, restart, stage]
  );

  return {
    stage,
    nextPin,
    value,
    setValue,
    error,
    passwordOpen,
    setPasswordOpen,
    passwordError,
    setPasswordError,
    lockedFor,
    submit,
    onComplete,
  };
}
