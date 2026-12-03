import { AppError } from '@/lib/errors';
import type { BvnVerifyResult, KycTier2Body } from '@/types/domain';

import { nairaWallet, setWalletBalance } from './ledger';
import { tierLimits } from './limits';
import { virtualAccountFor } from './seed';
import { isoNow, requireAccount, updateAccount } from './state';
import type { MockAccount } from './types';

function approve(account: MockAccount, tier: 'TIER_1' | 'TIER_2') {
  account.profile.kycTier = tier;
  account.kycSubmissions = account.kycSubmissions.filter((entry) => entry.targetTier !== tier);
  account.kycSubmissions.push({
    targetTier: tier, status: 'APPROVED', submittedAt: isoNow(), rejectionReason: null,
  });

  const wallet = nairaWallet(account);
  const ceiling = tierLimits(tier).maxBalance;
  const balance = wallet.balance.amount;
  const locked = ceiling === null ? 0 : Math.max(0, balance - ceiling);
  setWalletBalance(wallet, balance, locked);
}

export async function submitBvn(bvn: string): Promise<BvnVerifyResult> {
  if (!/^\d{11}$/.test(bvn)) {
    throw new AppError({ status: 422, code: 'VALIDATION_ERROR', message: 'Use an 11-digit BVN.' });
  }
  return updateAccount((account) => {
    if (account.profile.kycTier === 'TIER_0') approve(account, 'TIER_1');
    account.virtualAccount ??= virtualAccountFor(account.profile);
    return { kycTier: account.profile.kycTier, kycStatus: 'APPROVED', virtualAccount: account.virtualAccount };
  });
}

export async function submitTier2({ nin, documents }: KycTier2Body) {
  if (!/^\d{11}$/.test(nin) || !documents.length) {
    throw new AppError({ status: 422, code: 'VALIDATION_ERROR', message: 'Add a NIN and document.' });
  }
  return updateAccount((account) => {
    if (account.profile.kycTier === 'TIER_0') {
      throw new AppError({ status: 403, code: 'KYC_REQUIRED', message: 'Finish Tier 1 first.' });
    }
    if (account.profile.kycTier === 'TIER_1') approve(account, 'TIER_2');
    return { status: 'APPROVED' as const, tier: account.profile.kycTier };
  });
}

export async function getKyc() {
  const { profile, kycSubmissions } = requireAccount();
  return { tier: profile.kycTier, submissions: kycSubmissions };
}
