import type {
  Currency,
  GiftCardProductQuery,
  GiftCardTradeStatus,
  ServiceKind,
  TransactionQuery,
} from '@/types/domain';

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },

  me: {
    all: ['me'] as const,
    profile: ['me', 'profile'] as const,
    wallets: ['me', 'wallets'] as const,
    wallet: (currency: Currency) => ['me', 'wallets', currency] as const,
    transactions: ['me', 'transactions'] as const,
    transactionList: (query: TransactionQuery) => ['me', 'transactions', 'list', query] as const,
    transaction: (id: string) => ['me', 'transactions', id] as const,
    limits: (currency?: Currency) => ['me', 'limits', currency ?? 'NGN'] as const,
    kyc: ['me', 'kyc'] as const,
  },

  bills: {
    services: (kind: ServiceKind) => ['bills', 'services', kind] as const,
    variations: (serviceId: string) => ['bills', 'variations', serviceId] as const,
  },

  giftcards: {
    all: ['giftcards'] as const,
    countries: ['giftcards', 'countries'] as const,
    categories: ['giftcards', 'categories'] as const,
    brands: (countryIso?: string) => ['giftcards', 'brands', countryIso ?? 'all'] as const,
    products: (query: GiftCardProductQuery) => ['giftcards', 'products', query] as const,
    product: (productId: string) => ['giftcards', 'product', productId] as const,
    delivery: (reference: string) => ['giftcards', 'delivery', reference] as const,
  },

  giftcardTrades: {
    all: ['giftcardTrades'] as const,
    rateCard: ['giftcardTrades', 'rateCard'] as const,
    quote: (variantId: string | null, cardAmount: number | null, quantity: number) =>
      ['giftcardTrades', 'quote', variantId ?? 'none', cardAmount ?? 0, quantity] as const,
    list: (status?: GiftCardTradeStatus) =>
      ['giftcardTrades', 'list', status ?? 'all'] as const,
    trade: (tradeId: string) => ['giftcardTrades', 'trade', tradeId] as const,
  },

  limits: {
    tiers: ['limits', 'tiers'] as const,
  },

  notifications: {
    all: ['notifications'] as const,
    preferences: (accountId: string) => ['notificationPreferences', accountId] as const,
    list: (unreadOnly: boolean) => ['notifications', 'list', unreadOnly] as const,
    unreadCount: ['notifications', 'unreadCount'] as const,
    devices: ['notifications', 'devices'] as const,
  },

  deposits: {
    account: ['deposits', 'account'] as const,
  },

  withdrawals: {
    banks: ['withdrawals', 'banks'] as const,
    guess: (accountNumber: string) => ['withdrawals', 'guess', accountNumber] as const,
  },

} as const;

export const MONEY_MUTATION_KEYS = [
  queryKeys.me.wallets,
  queryKeys.me.transactions,
  ['me', 'limits'],
] as const;
