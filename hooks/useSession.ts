import { useSessionStore } from '@/store/session';
import type { KycTier, Profile } from '@/types/domain';

const TIER_ORDER: Record<KycTier, number> = {
  TIER_0: 0,
  TIER_1: 1,
  TIER_2: 2,
  TIER_3: 3,
};

export function useSession() {
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);

  return {
    status,
    user,
    isSignedIn: status === 'signedIn',
    hasPin: user?.hasPin ?? false,
    kycTier: user?.kycTier ?? 'TIER_0',
    atLeastTier: (tier: KycTier) => TIER_ORDER[user?.kycTier ?? 'TIER_0'] >= TIER_ORDER[tier],
  };
}

export { TIER_ORDER };

export function onboardingRoute(user: Profile | null | undefined) {
  if (!user) return '/(auth)/login' as const;
  if (user.hasPin) return '/(tabs)' as const;
  if (!user.emailVerified) return '/(auth)/verify' as const;
  return '/(auth)/set-pin' as const;
}
