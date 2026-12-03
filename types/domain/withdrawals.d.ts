import type { Transaction } from './wallet';



export interface Bank {
  name: string;
  code: string;
  slug?: string;
}

export interface ResolveAccountBody {
  accountNumber: string;
  bankCode: string;
}

export interface ResolvedAccount {
  accountName: string;
  accountNumber?: string;
  bankCode?: string;
}

export interface WithdrawalQuoteBody {
  amount: number;
}

export interface WithdrawBody {
  quoteReference: string;
  pin: string;
  bankCode: string;
  accountNumber: string;
}

export interface WithdrawResult {
  transaction: Transaction;
  accountName: string;
}
