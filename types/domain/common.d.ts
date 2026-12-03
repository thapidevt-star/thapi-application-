export type ObjectId = string;

export type Currency = 'NGN' | 'USD';

export interface Money {
  amount: number;
  currency: Currency;
}

export interface FieldIssue {
  field?: string;
  message?: string;
}

export type ErrorContext = Record<string, unknown>;
