export const CLIENT_CODES = {
  network: 'NETWORK_ERROR',
  timeout: 'TIMEOUT',
  unknown: 'UNKNOWN_ERROR',
  offline: 'OFFLINE',
  malformed: 'MALFORMED_RESPONSE',
} as const;

export interface ErrorCopy {
  title: string;
  body: string;
  retryable: boolean;
  actionLabel?: string;
}
