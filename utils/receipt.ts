import type { Transaction } from '@/types/domain';

export function receiptHref(transaction: Pick<Transaction, 'reference' | 'id'>) {
  return {
    pathname: '/transaction/[reference]' as const,
    params: { reference: transaction.reference, id: transaction.id },
  };
}
