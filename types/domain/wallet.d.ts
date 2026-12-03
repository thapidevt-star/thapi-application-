import type { ObjectId, Currency, Money } from './common';
import type { KycTier } from './auth';



export type WalletStatus = 'ACTIVE' | 'PND' | 'FROZEN' | 'CLOSED';

export interface Wallet {
  id: ObjectId;
  currency: Currency;
  balance: Money;
  heldBalance: Money;
  lockedBalance: Money;
  availableBalance: Money;
  status: WalletStatus;
}

export type TransactionStatus =
  | 'INITIATED'
  | 'PROCESSING'
  | 'PENDING_PROVIDER'
  | 'SUCCESS'
  | 'FAILED'
  | 'REVERSED'
  | 'REQUIRES_MANUAL_REVIEW';

export type TransactionType =
  | 'BILL_AIRTIME'
  | 'BILL_DATA'
  | 'BILL_ELECTRICITY'
  | 'BILL_CABLE'
  | 'BILL_BETTING'
  | 'BILL_EDUCATION'
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'ESCROW_HOLD'
  | 'ESCROW_RELEASE'
  | 'ESCROW_REFUND'
  | 'GIFTCARD_PURCHASE'
  | (string & {});

export interface FeeLine {
  code: string;
  label: string;
  amount: number;
}

export interface DeliverableItem {
  serial: string | null;
  pin: string;
}

export interface Deliverable {
  display: string;
  items: DeliverableItem[];
}

export interface Transaction {
  id: ObjectId;
  reference: string;
  type: TransactionType;
  status: TransactionStatus;
  currency: Currency;
  amount: number;
  fees: FeeLine[];
  feeTotal: number;
  totalDebit: number;
  displayDirection?: 'credit' | 'debit' | 'neutral';
  netAmount: number;
  beneficiary: string | null;
  beneficiaryName: string | null;
  quantity?: number;
  deliverable?: Deliverable | null;
  failureReason: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface TransactionPage {
  transactions: Transaction[];
  nextCursor: string | null;
}

export interface TransactionQuery {
  limit?: number;
  cursor?: string;
  search?: string;
  status?: TransactionStatus;
  type?: string;
  group?: 'wallet' | 'escrow' | 'bills';
  statusGroup?: 'processing';
}

export interface TierCeilings {
  maxPerTransaction: number | null;
  maxDaily: number | null;
  maxMonthly: number | null;
  maxBalance: number | null;
  overridden?: boolean;
}

export interface LimitTier {
  tier: KycTier;
  name: string;
  requirements: string[];
  limits: TierCeilings;
}

export interface TierLadder {
  currency: Currency;
  tiers: LimitTier[];
  movementLimitsApplyTo: string[];
  balanceCeilingNote: string | null;
}

export interface LimitUsage {
  tier: KycTier;
  dailySpent: number;
  monthlySpent: number;
  dailyRemaining: number | null;
  monthlyRemaining: number | null;
  balance: number;
  lockedBalance: number;
  spendableBalance: number;
  balanceRemaining: number | null;
  appliesTo: string[];
  limits: TierCeilings;
  tiers: LimitTier[];
  nextTier: LimitTier | null;
}
