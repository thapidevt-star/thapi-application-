import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useRecentTransactions } from '@/hooks/useTransactions';

export function useServicesOverview() {
  const theme = useTheme();
  const router = useRouter();
  const recent = useRecentTransactions(20);

  const beneficiaries = useMemo(() => {
    const seen = new Set<string>();
    const list: { beneficiary: string; type: string }[] = [];

    for (const transaction of recent.data ?? []) {
      if (!transaction.beneficiary) continue;
      const key = `${transaction.type}:${transaction.beneficiary}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        beneficiary: transaction.beneficiaryName ?? transaction.beneficiary,
        type: transaction.type,
      });
      if (list.length === 8) break;
    }

    return list;
  }, [recent.data]);

  return { theme, router, beneficiaries };
}
