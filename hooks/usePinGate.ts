import { useCallback, useState } from 'react';

export interface PinGate {
  open: boolean;
  pin: string;
  error: string | null;
  submitting: boolean;
  lockedFor: number | null;

  present: () => void;
  dismiss: () => void;
  setPin: (pin: string) => void;
  setError: (error: string | null) => void;
  setSubmitting: (submitting: boolean) => void;
  lock: (seconds: number) => void;
}

export function usePinGate(): PinGate {
  const [open, setOpen] = useState(false);
  const [pin, setPinValue] = useState('');
  const [error, setErrorValue] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lockedFor, setLockedFor] = useState<number | null>(null);

  const present = useCallback(() => {
    setPinValue('');
    setErrorValue(null);
    setOpen(true);
  }, []);

  const dismiss = useCallback(() => {
    setOpen(false);
    setPinValue('');
    setErrorValue(null);
    setSubmitting(false);
  }, []);

  const setPin = useCallback((next: string) => {
    setPinValue(next);
    setErrorValue(null);
  }, []);

  const setError = useCallback((next: string | null) => {
    setErrorValue(next);
    if (next) setPinValue('');
  }, []);

  const lock = useCallback((seconds: number) => {
    setLockedFor(seconds);
    setPinValue('');
  }, []);

  return {
    open,
    pin,
    error,
    submitting,
    lockedFor,
    present,
    dismiss,
    setPin,
    setError,
    setSubmitting,
    lock,
  };
}
