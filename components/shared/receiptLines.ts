import { transactionDirection, transactionLabel } from '@/constants/services';
import type { Transaction } from '@/types/domain';
import { formatMinor } from '@/utils/money';
import { formatDateTime } from '@/utils/date';

export interface ReceiptLine {
  label: string;
  value: string;
  copyable?: boolean;
  hint?: string;
}

export function receiptLines(transaction: Transaction, quantity: number): ReceiptLine[] {
  const currency = transaction.currency;
  const direction = transaction.displayDirection ?? transactionDirection(transaction.type);
  const escrow = transaction.type.startsWith('ESCROW_');
  const rows: ReceiptLine[] = [
    {
      label: 'Reference',
      value: transaction.reference,
      copyable: true,
      hint: 'Quote this if you contact support.',
    },
    { label: 'Type', value: transactionLabel(transaction.type) },
  ];

  if (transaction.beneficiaryName) {
    rows.push({ label: 'To', value: transaction.beneficiaryName });
  }
  if (transaction.beneficiary) {
    rows.push({ label: escrow ? 'Deal reference' : 'Account', value: transaction.beneficiary });
  }

  if (quantity > 1) {
    rows.push({ label: 'Quantity', value: String(quantity) });
  }

  rows.push({ label: 'Amount', value: formatMinor(transaction.amount, currency) });

  for (const fee of transaction.fees ?? []) {
    rows.push({ label: fee.label, value: formatMinor(fee.amount, currency) });
  }

  rows.push(
    { label: direction === 'credit' ? 'Total credited' : direction === 'neutral' ? 'Amount settled' : 'Total debited', value: formatMinor(transaction.totalDebit, currency) },
    { label: 'Started', value: formatDateTime(transaction.createdAt) }
  );

  if (transaction.completedAt) {
    rows.push({ label: 'Completed', value: formatDateTime(transaction.completedAt) });
  }

  return rows;
}
