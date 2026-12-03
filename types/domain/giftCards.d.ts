import type { TransactionStatus, Deliverable, Transaction } from './wallet';



export type DenominationType = 'FIXED' | 'RANGE' | 'FIXED_AND_RANGE';

export interface GiftCardCountry {
  isoCode: string;
  name: string;
  flagUrl: string | null;
  productCount: number;
}

export interface GiftCardCategory {
  id: number;
  name: string;
}

export interface GiftCardBrand {
  id: number;
  name: string;
  logoUrl: string | null;
  productCount: number;
}

export interface GiftCardProduct {
  id: string;
  name: string;
  brand: { id: number; name: string };
  category: { id: number; name: string } | null;
  country: { isoCode: string; name: string; flagUrl: string | null };
  global: boolean;
  logoUrl: string | null;
  denominationType: DenominationType;
  currency: string;
  denominations: number[];
  minAmount: number | null;
  maxAmount: number | null;
  redeemInstruction: string | null;
  requiresUserId: boolean;
}

export interface GiftCardProductDetail extends GiftCardProduct {
  redeemInstructionFull: string | null;
}

export interface GiftCardCode {
  cardNumber: string;
  pinCode: string | null;
  redemptionUrl: string | null;
}

export interface Paged<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface GiftCardQuoteBody {
  productId: string;
  amount: number;
  quantity?: number;
  recipientEmail: string;
  senderName: string;
  recipientPhone?: { countryCode: string; phoneNumber: string };
  additionalUserId?: string;
}

export interface GiftCardOrderBody {
  quoteReference: string;
  pin: string;
}

export interface GiftCardOrderResult {
  transaction: Transaction;
  cards: GiftCardCode[] | null;
}

export interface GiftCardDelivery {
  reference: string;
  status: TransactionStatus;
  deliverable: Deliverable | null;
}

export interface GiftCardProductQuery {
  brandId?: number;
  countryIso?: string;
  categoryId?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}
