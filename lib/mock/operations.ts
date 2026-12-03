import { AppError } from '@/lib/errors';

import { assertFourDigitPin } from './credentials';
import { requireAccount, updateAccount } from './state';
import type { MockAccount } from './types';

const completed = new Map<string, unknown>();

export function once<T>(scope: string, key: string, run: () => T): T {
  const scoped = [requireAccount().profile.id, scope, key].join(':');
  if (completed.has(scoped)) return completed.get(scoped) as T;
  const result = run();
  completed.set(scoped, result);
  return result;
}

export async function withPin<T>(
  scope: string,
  key: string,
  pin: string,
  run: (account: MockAccount) => T,
): Promise<T> {
  if (!requireAccount().profile.hasPin) {
    throw new AppError({ status: 403, code: 'PIN_NOT_SET', message: 'Set a transaction PIN first.' });
  }
  assertFourDigitPin(pin);
  return once(scope, key, () => updateAccount(run));
}
