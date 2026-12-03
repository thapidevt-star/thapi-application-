import { useEffect, useRef, useState } from 'react';

import { secondsUntil } from '@/utils/date';
import type { Quote } from '@/types/domain';

export function useQuoteCountdown(quote: Quote | null | undefined): number | null {
  const [remaining, setRemaining] = useState<number | null>(null);
  const anchor = useRef<{ reference: string; at: number; seconds: number } | null>(null);

  useEffect(() => {
    if (!quote) {
      anchor.current = null;
      setRemaining(null);
      return;
    }

    if (anchor.current?.reference !== quote.reference) {
      anchor.current = {
        reference: quote.reference,
        at: Date.now(),
        seconds: quote.expiresInSeconds,
      };
    }

    const tick = () => {
      const base = anchor.current;
      if (!base) return 0;
      const elapsed = Math.floor((Date.now() - base.at) / 1000);
      const left = Math.max(0, base.seconds - elapsed);
      setRemaining(left);
      return left;
    };

    tick();
    const timer = setInterval(() => {
      if (tick() <= 0) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [quote]);

  return remaining;
}

export function useCountdown(expiresAt: string | null | undefined): number | null {
  const [remaining, setRemaining] = useState<number | null>(() =>
    expiresAt ? secondsUntil(expiresAt) : null
  );

  useEffect(() => {
    if (!expiresAt) {
      setRemaining(null);
      return;
    }

    setRemaining(secondsUntil(expiresAt));

    const timer = setInterval(() => {
      const next = secondsUntil(expiresAt);
      setRemaining(next);
      if (next <= 0) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  return remaining;
}

export function useSecondsCountdown(initialSeconds: number | null): number {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    setDeadline(initialSeconds === null ? null : Date.now() + initialSeconds * 1000);
  }, [initialSeconds]);

  useEffect(() => {
    if (deadline === null) {
      setRemaining(0);
      return;
    }

    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      return next;
    };

    tick();
    const timer = setInterval(() => {
      if (tick() <= 0) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  return remaining;
}
