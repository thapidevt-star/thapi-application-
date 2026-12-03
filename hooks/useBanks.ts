import { useQuery } from '@tanstack/react-query';

import { mockWithdrawals } from '@/lib/mock/withdrawals';
import { STALE } from '@/lib/query/client';
import { queryKeys } from '@/lib/query/keys';

export function useBanks() {
  return useQuery({
    queryKey: queryKeys.withdrawals.banks,
    queryFn: mockWithdrawals.banks,
    staleTime: STALE.day,
  });
}
