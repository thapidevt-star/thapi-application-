import { BANK_LOGOS } from '@/constants/bankLogos';
import { AppError } from '@/lib/errors';
import type { Bank, LimitUsage, ResolveAccountBody, ResolvedAccount, WithdrawBody, WithdrawResult } from '@/types/domain';

import { getPayouts } from './accountSetup';
import { recordTransfer } from './ledger';
import { getLimitUsage } from './limits';
import { withPin } from './operations';
import { createQuoteBook, makeQuote } from './quotes';

const banks: Bank[] = BANK_LOGOS.map(({ code, name }) => ({ code, name }));
const quotes = createQuoteBook<null>();
const TRANSFER_FEE = { code: 'TRANSFER_FEE', label: 'Transfer fee', amount: 5_000 };
export const SAMPLE_RECIPIENT_NAME = 'Chidi Nwosu';

function transferLimits({ dailyRemaining, monthlyRemaining, limits }: LimitUsage): number[] {
  return [limits.maxPerTransaction, dailyRemaining, monthlyRemaining].filter((limit) => limit !== null);
}

function maximumAmount(available: number, limits: LimitUsage): number {
  return Math.max(0, Math.min(available - TRANSFER_FEE.amount, ...transferLimits(limits)));
}

async function resolve({ bankCode, accountNumber }: ResolveAccountBody): Promise<ResolvedAccount> {
  if (!/^\d{10}$/.test(accountNumber) || !banks.some(({ code }) => code === bankCode)) {
    throw new AppError({ status: 422, code: 'INVALID_ACCOUNT', message: 'Check the bank and account number.' });
  }

  const saved = getPayouts().find((entry) => entry.accountNumber === accountNumber && entry.bankCode === bankCode);
  return { accountName: saved?.accountName ?? SAMPLE_RECIPIENT_NAME, accountNumber, bankCode };
}

async function quote({ amount }: { amount: number }) {
  const limits = await getLimitUsage();
  if (transferLimits(limits).some((cap) => amount > cap)) {
    throw new AppError({ status: 422, code: 'LIMIT_EXCEEDED', message: 'This transfer is over your current limit.' });
  }
  return quotes.save(makeQuote(amount, [TRANSFER_FEE]), null);
}

async function withdraw(body: WithdrawBody, key: string): Promise<WithdrawResult> {
  const { accountName, accountNumber } = await resolve(body);
  return withPin(
    'withdrawal', key, body.pin,
    (account) => quotes.consume(body.quoteReference, (price) => ({
      accountName,
      transaction: recordTransfer(account, {
        type: 'WITHDRAWAL', amount: price.amount, fees: price.fees,
        beneficiary: accountNumber, beneficiaryName: accountName,
      }),
    })),
  );
}

export const mockWithdrawals = { banks: async () => banks, resolve, quote, withdraw, maximumAmount };
