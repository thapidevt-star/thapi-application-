import { useCallback } from 'react';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { haptics } from '@/lib/haptics';
import { useVirtualAccount } from '@/hooks/useVirtualAccount';
import { mockDeposits } from '@/lib/mock/deposits';
import { AppError } from '@/lib/errors';
import { queryKeys } from '@/lib/query/keys';
import { useToast } from '@/store/ui';

export function useDeposit() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { gate, account, readyAccount, copyNumber } = useVirtualAccount();

  const pendingAllocation = account.data?.status === 'PENDING';

  const issue = useMutation({
    mutationFn: mockDeposits.issueAccount,
    onSuccess: (issued) => {
      queryClient.setQueryData(queryKeys.deposits.account, issued);
      haptics.success();

      if (issued?.status === 'PENDING') {
        toast.show({
          tone: 'warning',
          message: 'Requested. Your account number usually appears within a minute.',
          duration: 6000,
        });
        void queryClient.invalidateQueries({ queryKey: queryKeys.deposits.account });
        return;
      }

      toast.show({ tone: 'success', message: 'Your account number is ready.' });
    },
    onError: (error: unknown) => {
      if (error instanceof AppError && error.status === 403) {
        router.push('/kyc/tier1');
        return;
      }
      toast.show({
        tone: 'danger',
        message: error instanceof AppError ? error.message : 'Could not create your account number.',
      });
    },
  });

  const shareDetails = useCallback(async () => {
    if (!readyAccount) return;
    try {
      await Share.share({
        message: [
          `Bank: ${readyAccount.bankName}`,
          `Account number: ${readyAccount.accountNumber}`,
          `Account name: ${readyAccount.accountName}`,
        ].join('\n'),
      });
    } catch {
      toast.show({ tone: 'danger', message: 'Could not share account details.' });
    }
  }, [readyAccount, toast]);

  const notIssued = !account.isLoading && !account.isError && account.data == null;

  return {
    gate,
    account,
    pendingAllocation,
    issue,
    copyNumber,
    shareDetails,
    notIssued,
    readyAccount,
  };
}
