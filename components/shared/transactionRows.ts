import type { Transaction } from '@/types/domain';
import { formatDayGroup, lagosDayKey } from '@/utils/date';

export type TransactionHistoryRow =
  | { kind: 'header'; key: string; label: string }
  | { kind: 'transaction'; key: string; transaction: Transaction; divided: boolean };

export function transactionRows(
  transactions: readonly Transaction[],
  { grouped = false } = {},
): TransactionHistoryRow[] {
  const days = new Map<string, Transaction[]>();
  for (const transaction of transactions) {
    const day = lagosDayKey(transaction.createdAt);
    const entries = days.get(day);
    if (entries) entries.push(transaction);
    else days.set(day, [transaction]);
  }

  const rows: TransactionHistoryRow[] = [];

  for (const [day, entries] of days) {
    rows.push({
      kind: 'header',
      key: `header:${day}`,
      label: formatDayGroup(entries[0].createdAt, grouped),
    });

    entries.forEach((transaction, index) => {
      rows.push({ kind: 'transaction', key: transaction.reference, transaction, divided: index > 0 });
    });
  }

  return rows;
}

