import { DEMO_TIERS, DEMO_TIER_LADDER } from '@/lib/mock/fixtures/wallets';
import type { Currency, KycTier, LimitUsage } from '@/types/domain';

import { requireAccount } from './state';

export function tierLimits(tier: KycTier) {
  return (DEMO_TIERS.find((entry) => entry.tier === tier) ?? DEMO_TIERS[DEMO_TIERS.length - 1]).limits;
}

function remaining(ceiling: number | null, used: number) {
  return ceiling === null ? null : Math.max(0, ceiling - used);
}

export async function getLimitUsage(currency: Currency = 'NGN'): Promise<LimitUsage> {
  const { profile, wallets, transactions } = requireAccount();
  const wallet = wallets.find((entry) => entry.currency === currency);
  const balance = wallet?.balance.amount ?? 0;
  const limits = tierLimits(profile.kycTier);
  const stamp = new Date().toISOString();
  const withdrawals = transactions.filter((item) =>
    item.currency === currency && item.type === 'WITHDRAWAL' && item.status === 'SUCCESS'
  );
  const sumSince = (date: string) => withdrawals
    .filter((item) => item.createdAt.startsWith(date))
    .reduce((sum, item) => sum + item.amount, 0);
  const dailySpent = sumSince(stamp.slice(0, 10));
  const monthlySpent = sumSince(stamp.slice(0, 7));

  return {
    tier: profile.kycTier,
    dailySpent,
    monthlySpent,
    dailyRemaining: remaining(limits.maxDaily, dailySpent),
    monthlyRemaining: remaining(limits.maxMonthly, monthlySpent),
    balance,
    lockedBalance: wallet?.lockedBalance.amount ?? 0,
    spendableBalance: wallet?.availableBalance.amount ?? 0,
    balanceRemaining: remaining(limits.maxBalance, balance),
    appliesTo: DEMO_TIER_LADDER.movementLimitsApplyTo,
    limits,
    tiers: DEMO_TIERS,
    nextTier: DEMO_TIERS.find((entry) => entry.tier > profile.kycTier) ?? null,
  };
}

export const mockLimits = {
  tiers: async () => DEMO_TIER_LADDER,
  mine: getLimitUsage,
};
