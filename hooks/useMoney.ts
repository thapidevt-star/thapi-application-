import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';

import { mockAccount } from '@/lib/mock/account';
import { queryKeys, MONEY_MUTATION_KEYS } from '@/lib/query/keys';
import { STALE } from '@/lib/query/client';
import { useSession } from './useSession';
import type { Currency, Wallet } from '@/types/domain';
import { formatMinor, zero } from '@/utils/money';

export function useWallets() {
  const { isSignedIn } = useSession();

  return useQuery({
    queryKey: queryKeys.me.wallets,
    queryFn: async () => (await mockAccount.wallets()).wallets,
    enabled: isSignedIn,
    staleTime: STALE.wallets,
    refetchOnWindowFocus: true,
  });
}

export function useWallet(currency: Currency = 'NGN') {
  const query = useWallets();
  const wallet: Wallet | undefined = query.data?.find((entry) => entry.currency === currency);

  const locked = wallet?.lockedBalance ?? zero(currency);

  return {
    ...query,
    wallet,
    available: wallet?.availableBalance ?? zero(currency),
    held: wallet?.heldBalance ?? zero(currency),
    locked,
    hasLocked: locked.amount > 0,
    ledger: wallet?.balance ?? zero(currency),
  };
}

export function useMoneyInvalidation() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    for (const key of MONEY_MUTATION_KEYS) {
      void queryClient.invalidateQueries({ queryKey: key });
    }
  }, [queryClient]);
}

export function useMoneyRefreshOnFocus() {
  const queryClient = useQueryClient();

  useFocusEffect(
    useCallback(() => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.me.wallets,
        refetchType: 'active',
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.me.transactions,
        refetchType: 'active',
      });
    }, [queryClient])
  );
}

export function useMoneyFormat(currency: Currency = 'NGN') {
  return useCallback(
    (minor: number, options?: Parameters<typeof formatMinor>[2]) =>
      formatMinor(minor, currency, options),
    [currency]
  );
}
