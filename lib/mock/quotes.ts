import { AppError } from '@/lib/errors';
import type { FeeLine, Quote } from '@/types/domain';

import { assertAmount } from './ledger';
import { reference, requireAccount } from './state';

const QUOTE_SECONDS = 120;

export function makeQuote(amount: number, fees: FeeLine[] = [], quantity?: number): Quote {
  assertAmount(amount);
  const feeTotal = fees.reduce((total, fee) => total + fee.amount, 0);
  return {
    reference: reference('QUOTE'),
    amount,
    quantity,
    currency: 'NGN',
    fees: fees.map((fee) => ({ ...fee, deductionMode: 'ON_TOP' })),
    feeTotal,
    totalDebit: amount + feeTotal,
    netAmount: amount,
    expiresAt: new Date(Date.now() + QUOTE_SECONDS * 1000).toISOString(),
    expiresInSeconds: QUOTE_SECONDS,
  };
}

export function createQuoteBook<T>() {
  const entries = new Map<string, { owner: string; quote: Quote; details: T }>();
  return {
    save(quote: Quote, details: T) {
      entries.set(quote.reference, { owner: requireAccount().profile.id, quote, details });
      return quote;
    },
    consume<R>(ref: string, run: (quote: Quote, details: T) => R): R {
      const entry = entries.get(ref);
      if (!entry || entry.owner !== requireAccount().profile.id) {
        throw new AppError({ status: 409, code: 'QUOTE_NOT_FOUND', message: 'Get a new quote to continue.' });
      }
      if (Date.parse(entry.quote.expiresAt) <= Date.now()) {
        entries.delete(ref);
        throw new AppError({ status: 409, code: 'QUOTE_EXPIRED', message: 'That price expired. Try again.' });
      }
      const result = run(entry.quote, entry.details);
      entries.delete(ref);
      return result;
    },
  };
}
