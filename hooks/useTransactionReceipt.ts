import { useQuery } from '@tanstack/react-query';

import { mockAccount } from '@/lib/mock/account';
import { queryKeys } from '@/lib/query/keys';

export function useTransactionReceipt(reference: string, id?: string) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.me.transaction(id ?? reference),
    queryFn: () => mockAccount.transaction(id ?? '', reference),
    enabled: Boolean(id || reference),
  });

  return { transaction: data, isLoading, error, refetch: () => void refetch() };
}
