import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useMoneyRefreshOnFocus, useWallet } from '@/hooks/useMoney';
import { useTierStanding } from '@/hooks/useLimits';
import type { Filter } from './WalletOverview.shared';

export function useWalletOverview() {
  const theme = useTheme();
  const router = useRouter();
  const wallet = useWallet('NGN');
  const standing = useTierStanding();
  const [filter, setFilter] = useState<Filter>('all');
  useMoneyRefreshOnFocus();

  const lockedExplanation = standing.next
    ? `This is yours — it went over your wallet ceiling. ${standing.next.name} verification releases it automatically.`
    : 'This is yours — it went over your wallet ceiling. Finishing verification releases it automatically.';

  return {
    theme,
    router,
    wallet,
    filter,
    setFilter,
    lockedExplanation,
  };
}
