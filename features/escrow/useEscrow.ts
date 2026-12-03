import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useMoneyInvalidation } from '@/hooks/useMoney';
import { useSession } from '@/hooks/useSession';
import { mockEscrow } from '@/lib/mock/escrow';

export const escrowKeys = {
  all: ['escrow'] as const,
  orders: ['escrow', 'orders'] as const,
  order: (id: string) => ['escrow', 'orders', id] as const,
  case: (id: string) => ['escrow', 'case', id] as const,
  chat: (id: string) => ['escrow', 'chat', id] as const,
  desk: ['escrow', 'desk'] as const,
};

export function useEscrowOrders() {
  const { isSignedIn } = useSession();
  return useQuery({
    queryKey: escrowKeys.orders,
    queryFn: mockEscrow.list,
    enabled: isSignedIn,
  });
}

export function useEscrowOrder(id: string) {
  const { isSignedIn } = useSession();
  return useQuery({
    queryKey: escrowKeys.order(id),
    queryFn: () => mockEscrow.get(id),
    enabled: isSignedIn && Boolean(id),
  });
}

export function useEscrowRefresh() {
  const queryClient = useQueryClient();
  const invalidateMoney = useMoneyInvalidation();
  return () => {
    void queryClient.invalidateQueries({ queryKey: escrowKeys.all });
    invalidateMoney();
  };
}
