import { useMemo } from 'react';

import { useSession } from './useSession';
import type { KycTier } from '@/types/domain';

export interface KycGateResult {
  allowed: boolean;
  currentTier: KycTier;
  requiredTier: KycTier;
  title: string;
  body: string;
  actionLabel: string;
  route: '/kyc/tier1' | '/kyc/tier2' | '/kyc';
}

const COPY: Record<'TIER_1' | 'TIER_2', { title: string; body: string }> = {
  TIER_1: {
    title: 'Verify your identity first',
    body: 'Confirm your identity to continue setting up your wallet.',
  },
  TIER_2: {
    title: 'Complete verification',
    body: 'Finish your identity and address checks to use your wallet and escrow.',
  },
};

export function useKycGate(requiredTier: 'TIER_1' | 'TIER_2'): KycGateResult {
  const { kycTier, atLeastTier } = useSession();

  return useMemo(() => {
    const allowed = atLeastTier(requiredTier);
    const copy = COPY[requiredTier];

    const route =
      requiredTier === 'TIER_2' && !atLeastTier('TIER_1')
        ? ('/kyc/tier1' as const)
        : requiredTier === 'TIER_2'
          ? ('/kyc' as const)
          : ('/kyc/tier1' as const);

    return {
      allowed,
      currentTier: kycTier,
      requiredTier,
      title: copy.title,
      body: copy.body,
      actionLabel: 'Verify now',
      route,
    };
  }, [atLeastTier, kycTier, requiredTier]);
}
