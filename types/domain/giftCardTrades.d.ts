

export type GiftCardTradeCardType = 'PHYSICAL' | 'ECODE';

export type GiftCardTradeReceiptType =
  | 'CASH_RECEIPT'
  | 'CARD_RECEIPT'
  | 'NO_RECEIPT'
  | 'ECODE_RECEIPT'
  | (string & {});

export interface GiftCardTradeRateTier {
  id: string;
  minAmount: number;
  maxAmount: number;
  rate: number;
}

export interface GiftCardTradeVariant {
  id: string;
  countryIso: string;
  countryName: string;
  flagUrl?: string | null;
  cardCurrency: string;
  cardType: GiftCardTradeCardType;
  receiptType: GiftCardTradeReceiptType;
  requiresImages: boolean;
  minImages: number;
  maxImages: number;
  requiresEcode: boolean;
  tiers: GiftCardTradeRateTier[];
}

export interface GiftCardTradeBrand {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  sortOrder: number;
  variants: GiftCardTradeVariant[];
}

export interface GiftCardTradeQuoteBody {
  variantId: string;
  cardAmount: number;
  quantity: number;
}

export interface GiftCardTradeQuote {
  variantId: string;
  cardCurrency: string;
  cardAmount: number;
  quantity: number;
  rate: number;
  rateTierMin: number;
  rateTierMax: number;
  payout: number;
}

export interface GiftCardTradeImage {
  url: string;
  mimeType: string;
  sha256: string;
  sizeBytes?: number;
}

export interface GiftCardTradeSubmitBody {
  variantId: string;
  cardAmount: number;
  quantity: number;
  images?: GiftCardTradeImage[];
  ecodes?: string[];
  comment?: string;
}

export type GiftCardTradeStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'APPROVED'
  | 'PARTIALLY_APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface GiftCardTrade {
  id: string;
  reference: string;
  status: GiftCardTradeStatus;

  brandName: string;
  brandSlug: string;
  brandLogoUrl?: string | null;
  countryIso: string;
  countryName: string;
  cardCurrency: string;
  cardType: GiftCardTradeCardType;
  receiptType: GiftCardTradeReceiptType;

  cardAmount: number;
  quantity: number;

  rateApplied: number;
  rateTierMin: number;
  rateTierMax: number;

  expectedPayout: number;
  approvedAmount: number | null;
  payoutAmount: number | null;
  lockedAmount: number | null;

  images: GiftCardTradeImage[];
  ecodeHints: string[] | null;

  rejectionReason: string | null;
  adminNote: string | null;

  submittedAt: string;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GiftCardTradePage {
  trades: GiftCardTrade[];
  nextCursor: string | null;
}

export interface GiftCardTradeQuery {
  limit?: number;
  cursor?: string;
  status?: GiftCardTradeStatus;
}
