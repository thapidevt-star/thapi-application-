import { useQuery } from '@tanstack/react-query';

import { mockBills } from '@/lib/mock/bills';
import { STALE } from '@/lib/query/client';
import { queryKeys } from '@/lib/query/keys';

import type { ServiceKind } from '@/types/domain';

export function useBillServices(kind: ServiceKind) {
  return useQuery({
    queryKey: queryKeys.bills.services(kind),
    queryFn: () => mockBills.services(kind),
    staleTime: STALE.hour,
  });
}

export function useBillVariations(serviceId: string | null) {
  return useQuery({
    queryKey: queryKeys.bills.variations(serviceId ?? 'none'),
    queryFn: () => mockBills.variations(serviceId as string),
    enabled: Boolean(serviceId),
    staleTime: STALE.hour,
  });
}
