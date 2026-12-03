import type { ObjectId, Currency } from './common';
import type { FeeLine, Transaction } from './wallet';



export type ServiceKind =
  | 'AIRTIME'
  | 'DATA'
  | 'ELECTRICITY'
  | 'CABLE';

export type BillTxType =
  | 'BILL_AIRTIME'
  | 'BILL_DATA'
  | 'BILL_ELECTRICITY'
  | 'BILL_CABLE';

export type BillVariant = 'prepaid' | 'postpaid' | 'renew' | 'change';

export interface BillService {
  id: ObjectId;
  name: string;
  kind: ServiceKind;
  code?: string;
  requiresBeneficiaryValidation: boolean;
  supportsQuantity?: boolean;
  maintenanceMessage: string | null;
}

export interface BillVariation {
  id: ObjectId;
  name: string;
  price: number;
  currency: Currency;
  validity?: string | null;
  description?: string | null;
}

export interface VerifyBillBody {
  serviceId: ObjectId;
  beneficiary: string;
  variant?: BillVariant;
  variationId?: ObjectId;
}

export interface VerifyBillResult {
  valid: boolean;
  name: string | null;
  details: Record<string, unknown>;
}

export interface BillQuoteBody {
  txType: BillTxType;
  serviceId?: ObjectId;
  variationId?: ObjectId;
  amount?: number;
  beneficiary: string;
  beneficiaryName?: string;
  variant?: BillVariant;
  quantity?: number;
}

export type FeeDeductionMode = 'ON_TOP' | 'INCLUSIVE';

export interface QuoteFee extends FeeLine {
  deductionMode: FeeDeductionMode;
}

export interface Quote {
  reference: string;
  amount: number;
  quantity?: number;
  currency: Currency;
  fees: QuoteFee[];
  feeTotal: number;
  totalDebit: number;
  netAmount: number;
  expiresAt: string;
  expiresInSeconds: number;
}

export interface PayBillBody {
  quoteReference: string;
  pin: string;
  variant?: BillVariant;
}

export interface PayBillResult {
  transaction: Transaction;
  token: string | null;
}
