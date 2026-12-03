import type { Transaction } from '@/types/domain';

export function initialEscrowActivity(now: number): Transaction[] {
  const timestamp = new Date(now - 86_400_000 + 11 * 3_600_000).toISOString();
  return [{
    id: 'escrow-activity-1042',
    reference: 'THP-ESC-1042',
    type: 'ESCROW_HOLD',
    status: 'SUCCESS',
    currency: 'NGN',
    amount: 8_500_000,
    fees: [{ code: 'ESCROW_BUYER_FEE', label: 'Buyer fee', amount: 170_000 }],
    feeTotal: 170_000,
    totalDebit: 8_670_000,
    netAmount: 8_500_000,
    beneficiary: 'ESC-1042',
    beneficiaryName: 'Tunde Adeyemi',
    failureReason: null,
    createdAt: timestamp,
    completedAt: timestamp,
  }];
}
