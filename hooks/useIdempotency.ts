import { useCallback, useRef } from 'react';
import { randomUUID } from 'expo-crypto';

export interface Intent<T> {
  key: string;
  body: T;
}

function sameBody<T>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  const keys = Object.keys(a) as (keyof T)[];
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((field) => Object.is(a[field], b[field]));
}

export function useIdempotency<T = void>() {
  const intent = useRef<Intent<T> | null>(null);

  const begin = useCallback((body: T): Intent<T> => {
    const held = intent.current;
    if (held && sameBody(held.body, body)) return held;
    const next: Intent<T> = { key: randomUUID(), body };
    intent.current = next;
    return next;
  }, []);

  const rotate = useCallback((): Intent<T> | null => {
    const held = intent.current;
    if (!held) return null;
    const next: Intent<T> = { key: randomUUID(), body: held.body };
    intent.current = next;
    return next;
  }, []);

  const reset = useCallback((): void => {
    intent.current = null;
  }, []);

  const current = useCallback((): Intent<T> | null => intent.current, []);

  return { begin, rotate, reset, current };
}
