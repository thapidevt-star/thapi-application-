import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';

import { useKycGate } from '@/hooks/useKycGate';
import { haptics } from '@/lib/haptics';
import { ACCOUNT_POLL_INTERVAL_MS, ACCOUNT_POLL_MAX_ATTEMPTS, mockDeposits } from '@/lib/mock/deposits';
import { queryKeys } from '@/lib/query/keys';
import { useToast } from '@/store/ui';

export function useVirtualAccount() {
  const gate = useKycGate('TIER_2');
  const toast = useToast();
  const account = useQuery({
    queryKey: queryKeys.deposits.account,
    queryFn: mockDeposits.account,
    enabled: gate.allowed,
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchInterval: ({ state }) =>
      state.data?.status === 'PENDING' && state.dataUpdateCount < ACCOUNT_POLL_MAX_ATTEMPTS
        ? ACCOUNT_POLL_INTERVAL_MS
        : false,
  });

  const data = account.data;
  const readyAccount = gate.allowed && data?.status === 'ACTIVE' && data.accountNumber && data.bankName
    ? { ...data, accountNumber: data.accountNumber, bankName: data.bankName }
    : null;
  const accountNumber = readyAccount?.accountNumber;

  const copyNumber = useCallback(async () => {
    if (!accountNumber) return;

    const copied = await Clipboard.setStringAsync(accountNumber).catch(() => false);
    if (copied) {
      haptics.success();
      toast.show({ tone: 'success', message: 'Account number copied.' });
    } else {
      toast.show({ tone: 'danger', message: 'Could not copy the account number.' });
    }
  }, [accountNumber, toast]);

  return { gate, account, readyAccount, copyNumber };
}
