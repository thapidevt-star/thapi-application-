import { AppError } from '@/lib/errors';
import type {
  ChangePasswordBody, LoginBody, PasswordResetGrant, Profile, RegisterBody, ResetPasswordBody,
  SetPinBody, VerifyPasswordResetBody,
} from '@/types/domain';

import { assertCode, assertFourDigitPin, assertPassword, hashPassword, normalizedIdentifier } from './credentials';
import { makeAccount } from './seed';
import { isoNow, readMockState, reference, requireAccount, updateAccount, updateMockState } from './state';

const RESET_SECONDS = 600;
const resetGrants = new Map<string, { accountId: string; expiresAt: number }>();

function findAccountId(identifier: string, state = readMockState()) {
  const key = normalizedIdentifier(identifier);
  return Object.values(state.accounts).find(({ profile }) =>
    [profile.email, profile.phone].some((value) => normalizedIdentifier(value) === key)
  )?.profile.id;
}

async function register(body: RegisterBody): Promise<{ user: Profile }> {
  const { email, phone, firstName, lastName, password } = body;
  const id = reference('PROFILE');
  const hash = await hashPassword(id, password);
  return updateMockState((draft) => {
    if (findAccountId(email, draft) || findAccountId(phone, draft)) {
      throw new AppError({ status: 409, code: 'ALREADY_REGISTERED', message: 'That email or phone is already registered.' });
    }

    const profile: Profile = {
      id, email: email.trim().toLowerCase(), phone: normalizedIdentifier(phone),
      firstName: firstName.trim(), lastName: lastName.trim(), status: 'PENDING_VERIFICATION',
      kycTier: 'TIER_0', emailVerified: false, phoneVerified: false,
      hasPin: false, twoFactorEnabled: false, createdAt: isoNow(),
    };
    draft.accounts[id] = makeAccount(profile, hash);
    return { user: profile };
  });
}

async function login({ identifier, password }: LoginBody): Promise<{ user: Profile }> {
  const state = readMockState();
  const id = findAccountId(identifier, state);
  if (!id) {
    throw new AppError({ status: 401, code: 'INVALID_CREDENTIALS', message: 'Those details are not correct.' });
  }
  const account = state.accounts[id];
  await assertPassword(account, password);
  return { user: account.profile };
}

async function changePassword({ currentPassword, newPassword }: ChangePasswordBody) {
  const account = requireAccount();
  const id = account.profile.id;
  await assertPassword(account, currentPassword);
  const hash = await hashPassword(id, newPassword);
  updateMockState((draft) => { draft.accounts[id].passwordHash = hash; });
}

async function setPin({ pin, password }: SetPinBody) {
  const account = requireAccount();
  const id = account.profile.id;
  await assertPassword(account, password);
  assertFourDigitPin(pin);
  updateMockState((draft) => {
    draft.accounts[id].profile.hasPin = true;
  });
}

async function verifyPasswordReset({ identifier, code }: VerifyPasswordResetBody): Promise<PasswordResetGrant> {
  assertCode(code);
  const accountId = findAccountId(identifier);
  if (!accountId) throw new AppError({ status: 422, code: 'OTP_INVALID', message: 'That code is not right.' });
  const resetToken = reference('RESET');
  resetGrants.set(resetToken, { accountId, expiresAt: Date.now() + RESET_SECONDS * 1000 });
  return { resetToken, expiresIn: RESET_SECONDS };
}

async function resetPassword({ identifier, resetToken, newPassword }: ResetPasswordBody) {
  const grant = resetGrants.get(resetToken);
  if (!grant || grant.expiresAt < Date.now() || grant.accountId !== findAccountId(identifier)) {
    throw new AppError({ status: 422, code: 'RESET_TOKEN_INVALID', message: 'That reset request expired.' });
  }
  const hash = await hashPassword(grant.accountId, newPassword);
  if (!resetGrants.delete(resetToken)) {
    throw new AppError({ status: 422, code: 'RESET_TOKEN_INVALID', message: 'That reset request expired.' });
  }
  updateMockState((draft) => { draft.accounts[grant.accountId].passwordHash = hash; });
}

export const mockAuth = {
  register,
  login,
  me: async () => requireAccount().profile,
  logoutAll: async () => ({ revoked: 1 }),
  changePassword,
  forgotPassword: async (_body: { identifier: string }) => null,
  verifyPasswordReset,
  resetPassword,
  setPin,
  sendEmailOtp: async () => {
    requireAccount();
    return null;
  },
  verifyEmailOtp: async (code: string) => {
    assertCode(code);
    return updateAccount((account) => {
      account.profile.emailVerified = true;
      account.profile.status = 'ACTIVE';
      return { user: account.profile };
    });
  },
};
