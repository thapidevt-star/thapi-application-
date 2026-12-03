import type { FieldIssue, ErrorContext } from '@/types/domain';

import { accountErrorCopy } from './error-copy/account';
import { moneyErrorCopy } from './error-copy/money';
import { requestErrorCopy } from './error-copy/request';
import type { ErrorCopy } from './errorMetadata';

export { CLIENT_CODES, type ErrorCopy } from './errorMetadata';

const CODE_COPY = { ...accountErrorCopy, ...moneyErrorCopy, ...requestErrorCopy };

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors: FieldIssue[];
  readonly context: ErrorContext;
  readonly requestId?: string;
  readonly retryAfter?: number;


  constructor(init: {
    status: number;
    code: string;
    message: string;
    errors?: FieldIssue[];
    context?: ErrorContext;
    requestId?: string;
    retryAfter?: number;

  }) {
    super(init.message);
    this.name = 'AppError';
    this.status = init.status;
    this.code = init.code;
    this.errors = init.errors ?? [];
    this.context = init.context ?? {};
    this.requestId = init.requestId;
    this.retryAfter = init.retryAfter;

  }

  get isNetwork(): boolean {
    return this.code === 'NETWORK_ERROR' || this.code === 'TIMEOUT';
  }

  fieldError(field: string): string | undefined {
    return this.errors.find((entry) => entry.field === field)?.message;
  }
}

export function isDefinitiveRejection(error: unknown): boolean {
  if (!(error instanceof AppError)) return false;
  if (error.code === 'IDEMPOTENT_REQUEST_IN_PROGRESS') return false;
  if (error.code === 'IDEMPOTENCY_KEY_REUSED') return false;
  return error.status >= 400 && error.status < 500;
}

export function describeError(error: unknown): ErrorCopy {
  if (!(error instanceof AppError)) {
    return {
      title: 'That did not go through',
      body: error instanceof Error && error.message ? error.message : 'Try that again in a moment.',
      retryable: true,
    };
  }

  if (error.code === 'PROVIDER_DECLINED') {
    return {
      title: 'The card provider refused this',
      body: error.message || 'The provider would not allow that just now.',
      retryable: false,
    };
  }

  const mapped = CODE_COPY[error.code];
  if (mapped) return mapped;

  if (error.status === 404) {
    return {
      title: 'Not found',
      body: error.message || 'That is not here.',
      retryable: false,
    };
  }

  if (error.status >= 500) {
    return {
      title: 'Thapi is having trouble',
      body: error.message || 'This is on our side. Try again in a moment.',
      retryable: true,
    };
  }

  return {
    title: 'That did not go through',
    body: error.message || 'Try that again in a moment.',
    retryable: error.status >= 500 || error.isNetwork,
  };
}

export function errorMessage(error: unknown): string {
  if (error instanceof AppError) {
    const mapped = CODE_COPY[error.code];
    if (mapped) return mapped.body;
    return error.message || 'That did not go through.';
  }
  return error instanceof Error && error.message ? error.message : 'That did not go through.';
}
