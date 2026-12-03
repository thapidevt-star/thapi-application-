import { AppError } from '@/lib/errors';
import { virtualAccountFor } from './seed';
import { requireAccount, updateAccount } from './state';

export const ACCOUNT_POLL_INTERVAL_MS = 4000;
export const ACCOUNT_POLL_MAX_ATTEMPTS = 15;

export const mockDeposits = {
  account: async () => requireAccount().virtualAccount,
  issueAccount: async () => updateAccount((account) => {
    if (account.profile.kycTier === 'TIER_0') {
      throw new AppError({ status: 403, code: 'KYC_REQUIRED', message: 'Complete Tier 1 first.' });
    }
    account.virtualAccount ??= virtualAccountFor(account.profile);
    return account.virtualAccount;
  }),
};
