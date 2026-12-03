import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useSession } from './useSession';
import { mockLimits } from '@/lib/mock/limits';
import { STALE } from '@/lib/query/client';
import { queryKeys } from '@/lib/query/keys';
import type { Currency, KycTier, LimitTier } from '@/types/domain';

export function useLimits(currency: Currency = 'NGN') {
  const { isSignedIn } = useSession();

  return useQuery({
    queryKey: queryKeys.me.limits(currency),
    queryFn: () => mockLimits.mine(currency),
    enabled: isSignedIn,
    staleTime: STALE.fiveMinutes,
  });
}

export function useTierLadder() {
  return useQuery({
    queryKey: queryKeys.limits.tiers,
    queryFn: mockLimits.tiers,
    staleTime: STALE.hour,
    refetchOnWindowFocus: false,
  });
}

export interface TierStanding {
  tier: KycTier;
  current: LimitTier | null;
  next: LimitTier | null;
  ladder: LimitTier[];
  ready: boolean;
  loading: boolean;
  index: number;
  total: number;
}

export function useTierStanding(currency: Currency = 'NGN'): TierStanding {
  const { kycTier } = useSession();
  const limits = useLimits(currency);
  const ladderQuery = useTierLadder();

  return useMemo(() => {
    const ladder =
      limits.data?.tiers && limits.data.tiers.length > 0
        ? limits.data.tiers
        : (ladderQuery.data?.tiers ?? []);

    const index = ladder.findIndex((entry) => entry.tier === kycTier);
    const current = index >= 0 ? ladder[index] : null;
    const next =
      limits.data?.nextTier ?? (index >= 0 ? (ladder[index + 1] ?? null) : null);

    return {
      tier: kycTier,
      current,
      next,
      ladder,
      ready: ladder.length > 0,
      loading: ladder.length === 0 && (limits.isLoading || ladderQuery.isLoading),
      index: index >= 0 ? index : 0,
      total: ladder.length,
    };
  }, [kycTier, ladderQuery.data, ladderQuery.isLoading, limits.data, limits.isLoading]);
}
