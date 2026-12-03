import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useMoneyInvalidation } from '@/hooks/useMoney';
import { useSession } from '@/hooks/useSession';
import { mockVerification } from '@/lib/mock/verification';
import { queryKeys } from '@/lib/query/keys';

export const VERIFICATION_KEY = ['identity', 'progress'] as const;

export function useVerification() {
  const { isSignedIn } = useSession();
  return useQuery({
    queryKey: VERIFICATION_KEY,
    queryFn: mockVerification.progress,
    enabled: isSignedIn,
  });
}

export function useRefreshVerification() {
  const client = useQueryClient();
  const invalidateMoney = useMoneyInvalidation();
  return () => {
    for (const key of [VERIFICATION_KEY, queryKeys.me.kyc, queryKeys.me.profile, queryKeys.deposits.account]) {
      void client.invalidateQueries({ queryKey: key });
    }
    invalidateMoney();
  };
}
