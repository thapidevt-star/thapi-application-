import type { LimitTier, TierLadder, Transaction, Wallet } from '@/types/domain';

const money = (amount: number, currency: 'NGN') => ({ amount, currency });

export const DEMO_WALLETS: Wallet[] = [
  {
    id: 'demo-wallet-ngn',
    currency: 'NGN',
    balance: money(28_545_075, 'NGN'),
    heldBalance: money(0, 'NGN'),
    lockedBalance: money(0, 'NGN'),
    availableBalance: money(28_545_075, 'NGN'),
    status: 'ACTIVE',
  },
];

export const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: 'demo-tx-deposit',
    reference: 'THP-1004',
    type: 'DEPOSIT',
    status: 'SUCCESS',
    currency: 'NGN',
    amount: 15_000_000,
    fees: [],
    feeTotal: 0,
    totalDebit: 15_000_000,
    netAmount: 15_000_000,
    beneficiary: null,
    beneficiaryName: 'Amina Bello',
    failureReason: null,
    createdAt: '2026-08-23T13:40:00.000Z',
    completedAt: '2026-08-23T13:40:12.000Z',
  },
  {
    id: 'demo-tx-airtime',
    reference: 'THP-1003',
    type: 'BILL_AIRTIME',
    status: 'SUCCESS',
    currency: 'NGN',
    amount: 500_000,
    fees: [],
    feeTotal: 0,
    totalDebit: 500_000,
    netAmount: 500_000,
    beneficiary: '08012345678',
    beneficiaryName: 'My MTN line',
    failureReason: null,
    createdAt: '2026-08-23T09:15:00.000Z',
    completedAt: '2026-08-23T09:15:08.000Z',
  },
  {
    id: 'demo-tx-power',
    reference: 'THP-1002',
    type: 'BILL_ELECTRICITY',
    status: 'SUCCESS',
    currency: 'NGN',
    amount: 1_200_000,
    fees: [],
    feeTotal: 0,
    totalDebit: 1_200_000,
    netAmount: 1_200_000,
    beneficiary: '45001234567',
    beneficiaryName: 'Home meter',
    failureReason: null,
    createdAt: '2026-08-22T16:25:00.000Z',
    completedAt: '2026-08-22T16:25:16.000Z',
  },
  {
    id: 'demo-tx-withdrawal',
    reference: 'THP-1001',
    type: 'WITHDRAWAL',
    status: 'PENDING_PROVIDER',
    currency: 'NGN',
    amount: 2_500_000,
    fees: [{ code: 'TRANSFER_FEE', label: 'Transfer fee', amount: 5_000 }],
    feeTotal: 5_000,
    totalDebit: 2_505_000,
    netAmount: 2_500_000,
    beneficiary: '0123456789',
    beneficiaryName: 'Ada Okafor',
    failureReason: null,
    createdAt: '2026-08-21T11:05:00.000Z',
    completedAt: null,
  },
];

export const DEMO_TIERS: LimitTier[] = [
  {
    tier: 'TIER_0',
    name: 'Starter',
    requirements: ['Email and phone'],
    limits: { maxPerTransaction: 5_000_000, maxDaily: 10_000_000, maxMonthly: 30_000_000, maxBalance: 5_000_000 },
  },
  {
    tier: 'TIER_1',
    name: 'Verified',
    requirements: ['BVN verification'],
    limits: { maxPerTransaction: 20_000_000, maxDaily: 50_000_000, maxMonthly: 200_000_000, maxBalance: 50_000_000 },
  },
  {
    tier: 'TIER_2',
    name: 'Premium',
    requirements: ['Identity documents'],
    limits: { maxPerTransaction: null, maxDaily: null, maxMonthly: null, maxBalance: null },
  },
];

export const DEMO_TIER_LADDER: TierLadder = {
  currency: 'NGN',
  tiers: DEMO_TIERS,
  movementLimitsApplyTo: ['WITHDRAWAL'],
  balanceCeilingNote: 'Funds above a tier ceiling remain yours and unlock after verification.',
};
