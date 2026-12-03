import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { mockAccount } from '@/lib/mock/account';
import { STALE } from '@/lib/query/client';
import { queryKeys } from '@/lib/query/keys';
import { useSession } from './useSession';
import type { Transaction, TransactionQuery } from '@/types/domain';

export function useRecentTransactions(limit = 5) {
  const { isSignedIn } = useSession();

  return useQuery({
    queryKey: queryKeys.me.transactionList({ limit }),
    queryFn: () => mockAccount.transactions({ limit }),
    enabled: isSignedIn,
    staleTime: STALE.transactions,
    select: (page) => page.transactions,
  });
}

export function useTransactionHistory(filters: Omit<TransactionQuery, 'cursor'> = {}) {
  const { isSignedIn } = useSession();

  return useInfiniteQuery({
    queryKey: queryKeys.me.transactionList(filters),
    queryFn: ({ pageParam }) =>
      mockAccount.transactions({ ...filters, limit: filters.limit ?? 20, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: isSignedIn,
    staleTime: STALE.transactions,
  });
}

export function flattenTransactions(
  pages: { transactions: Transaction[] }[] | undefined
): Transaction[] {
  return pages?.flatMap((page) => page.transactions) ?? [];
}
