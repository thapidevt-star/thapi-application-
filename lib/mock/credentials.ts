import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { AppError } from '@/lib/errors';
import { transactionPinError } from '@/utils/validation/pin';

import { MOCK_ACCOUNT_ID, MOCK_CODE, MOCK_PASSWORD } from './config';
import type { MockAccount } from './types';

export function normalizedIdentifier(value: string) {
  const key = value.trim().toLowerCase().replace(/\s/g, '');
  return key.startsWith('+234') ? '0' + key.slice(4) : key;
}

export function hashPassword(accountId: string, password: string) {
  return digestStringAsync(CryptoDigestAlgorithm.SHA256, [accountId, 'password', password].join(':'));
}

export async function assertPassword(account: MockAccount, password: string) {
  const matches = account.passwordHash
    ? account.passwordHash === await hashPassword(account.profile.id, password)
    : account.profile.id === MOCK_ACCOUNT_ID && password === MOCK_PASSWORD;
  if (!matches) {
    throw new AppError({ status: 401, code: 'INVALID_CREDENTIALS', message: 'Those details are not correct.' });
  }
}

export function assertFourDigitPin(pin: string) {
  const message = transactionPinError(pin);
  if (message) {
    throw new AppError({ status: 403, code: 'PIN_INVALID', message });
  }
}

export function assertCode(code: string) {
  if (code !== MOCK_CODE) {
    throw new AppError({ status: 422, code: 'OTP_INVALID', message: 'That code is not right.' });
  }
}
