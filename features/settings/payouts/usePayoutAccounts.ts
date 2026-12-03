import { useQuery } from '@tanstack/react-query';

import { useSession } from '@/hooks/useSession';
import { mockPayouts } from '@/lib/mock/accountSetup';

export const PAYOUTS_KEY = ['payouts'] as const;

export function usePayoutAccounts() {
  const { isSignedIn } = useSession();
  return useQuery({ queryKey: PAYOUTS_KEY, queryFn: mockPayouts.list, enabled: isSignedIn });
}
