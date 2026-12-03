import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/hooks/useTheme';
import { useSession } from '@/hooks/useSession';
import { useMoneyRefreshOnFocus, useWallet } from '@/hooks/useMoney';
import { useRecentTransactions } from '@/hooks/useTransactions';
import { useUnreadCount } from '@/hooks/useNotifications';
import { useVirtualAccount } from '@/hooks/useVirtualAccount';
import { escrowKeys, useEscrowOrders } from '@/features/escrow/useEscrow';
import { queryKeys } from '@/lib/query/keys';
import { getCurrentDealProgress } from './homeDealProgress';

export function useHomeDashboard() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useSession();

  const walletQuery = useWallet('NGN');
  const transactionsQuery = useRecentTransactions(5);
  const { data: deals } = useEscrowOrders();
  const currentDeal = deals ? getCurrentDealProgress(deals) : undefined;
  const { readyAccount, copyNumber } = useVirtualAccount();
  const unreadCount = useUnreadCount().data ?? 0;
  useMoneyRefreshOnFocus();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.me.wallets }),
        queryClient.invalidateQueries({ queryKey: queryKeys.me.transactions }),
        queryClient.invalidateQueries({ queryKey: queryKeys.deposits.account }),
        queryClient.invalidateQueries({ queryKey: escrowKeys.orders }),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [queryClient]);

  return {
    theme,
    router,
    user,
    walletQuery,
    transactionsQuery,
    currentDeal,
    readyAccount,
    copyNumber,
    unreadCount,
    refreshing,
    onRefresh,
  };
}
