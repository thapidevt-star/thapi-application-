import { type ErrorCopy } from '../errorMetadata';

export const moneyErrorCopy: Record<string, ErrorCopy> = {
  INSUFFICIENT_BALANCE: {
    title: 'Not enough in your wallet',
    body: 'Add money to your wallet, then try this again.',
    retryable: false,
    actionLabel: 'Add money',
  },

  QUOTE_EXPIRED: {
    title: 'That price has expired',
    body: 'Prices are held for a short window. Get a fresh price and confirm again.',
    retryable: true,
    actionLabel: 'Refresh price',
  },

  CARD_NOT_ACTIVE: {
    title: 'This card cannot be used',
    body: 'It is frozen or closed. Unfreeze it first, or open a new one.',
    retryable: false,
  },

  LIMIT_EXCEEDED: {
    title: 'Over your withdrawal limit',
    body: 'This is more than you can transfer out right now. It does not affect paying bills or buying airtime from your balance. Daily and monthly windows reset at midnight Lagos time.',
    retryable: false,
    actionLabel: 'See limits',
  },

  WALLET_DEBIT_BLOCKED: {
    title: 'This wallet cannot pay out',
    body: 'There is a hold on it. Contact support to lift it.',
    retryable: false,
  },

  QUOTE_ALREADY_USED: {
    title: 'That price has been used',
    body: 'A price can only be paid once. Get a fresh one to pay again.',
    retryable: true,
    actionLabel: 'Refresh price',
  },

  QUOTE_NOT_FOUND: {
    title: 'That price is gone',
    body: 'Get a fresh price and confirm again.',
    retryable: true,
    actionLabel: 'Refresh price',
  },

  PRICE_CHANGED: {
    title: 'The price changed',
    body: 'Check the new total before you confirm.',
    retryable: true,
    actionLabel: 'Refresh price',
  },

  IDEMPOTENCY_KEY_REQUIRED: {
    title: 'That did not go through',
    body: 'Start the payment again from the beginning.',
    retryable: false,
  },

  IDEMPOTENCY_KEY_REUSED: {
    title: 'Something changed mid-payment',
    body: 'The details moved after you confirmed. Start again so you can check the new total.',
    retryable: false,
  },

  IDEMPOTENT_REQUEST_IN_PROGRESS: {
    title: 'Still working on it',
    body: 'Your last attempt is still going through. Give it a moment — do not pay again.',
    retryable: false,
  },

  AMOUNT_OUT_OF_RANGE: {
    title: 'That amount is not available',
    body: 'This card only sells the amounts listed. Pick one of those and try again.',
    retryable: false,
  },

  PLAN_UNAVAILABLE: {
    title: 'No longer on sale',
    body: 'This one has just been withdrawn. Nothing was charged — pick another.',
    retryable: false,
  },

  CARD_LIMIT_REACHED: {
    title: 'Card limit reached',
    body: 'You have as many cards as this account allows. Close one to open another.',
    retryable: false,
  },

  CARD_CUSTOMER_NOT_REGISTERED: {
    title: 'A couple more details needed',
    body: 'The card provider needs your date of birth, address or an ID number before it can issue a card.',
    retryable: false,
  },
};
