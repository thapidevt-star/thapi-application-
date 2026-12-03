import { AppError } from '@/lib/errors';
import type { FeeLine, Transaction, TransactionType, Wallet } from '@/types/domain';

import { isoNow, reference } from './state';
import type { MockAccount } from './types';

interface Transfer {
  type: TransactionType;
  amount: number;
  fees?: FeeLine[];
  credit?: boolean;
  affectsWallet?: boolean;
  locked?: number;
  beneficiary?: string | null;
  beneficiaryName?: string | null;
  quantity?: number;
  reference?: string;
  deliverable?: Transaction['deliverable'];
}

export function nairaWallet(account: MockAccount): Wallet {
  const wallet = account.wallets.find((entry) => entry.currency === 'NGN');
  if (!wallet) throw new Error('The local NGN wallet is missing.');
  return wallet;
}

export function setWalletBalance(wallet: Wallet, balance: number, locked: number) {
  wallet.balance = { amount: balance, currency: wallet.currency };
  wallet.lockedBalance = { amount: locked, currency: wallet.currency };
  wallet.availableBalance = { amount: balance - locked - wallet.heldBalance.amount, currency: wallet.currency };
}

export function recordTransfer(account: MockAccount, transfer: Transfer): Transaction {
  const wallet = nairaWallet(account);
  const { amount, credit = false, fees = [] } = transfer;
  const feeTotal = fees.reduce((total, line) => total + line.amount, 0);
  const totalDebit = amount + feeTotal;

  const affectsWallet = transfer.affectsWallet !== false;
  if (affectsWallet && !credit && totalDebit > wallet.availableBalance.amount) {
    throw new AppError({ status: 402, code: 'INSUFFICIENT_FUNDS', message: 'Not enough available balance for this.' });
  }

  if (affectsWallet) {
    const balance = wallet.balance.amount + (credit ? amount : -totalDebit);
    setWalletBalance(wallet, balance, wallet.lockedBalance.amount + (transfer.locked ?? 0));
  }

  const timestamp = isoNow();
  const transaction: Transaction = {
    id: reference('TX'),
    reference: transfer.reference ?? reference('THP'),
    type: transfer.type,
    currency: 'NGN',
    status: 'SUCCESS',
    amount,
    totalDebit,
    displayDirection: affectsWallet ? (credit ? 'credit' : 'debit') : 'neutral',
    netAmount: amount,
    fees,
    feeTotal,
    beneficiary: transfer.beneficiary ?? null,
    beneficiaryName: transfer.beneficiaryName ?? null,
    quantity: transfer.quantity,
    deliverable: transfer.deliverable,
    failureReason: null,
    createdAt: timestamp,
    completedAt: timestamp,
  };
  account.transactions.unshift(transaction);
  account.notifications.unshift({
    id: reference('NOTICE'),
    category: 'TRANSACTION',
    title: credit ? 'Wallet credited' : 'Transaction complete',
    body: 'Open the receipt to see the transaction details.',
    screen: null,
    data: { reference: transaction.reference, transactionId: transaction.id },
    readAt: null,
    createdAt: timestamp,
  });
  return transaction;
}

export function assertAmount(amount: number) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new AppError({ status: 422, code: 'INVALID_AMOUNT', message: 'Enter an amount greater than zero.' });
  }
}
