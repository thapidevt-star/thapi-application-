import type { TransactionStatus } from '@/types/domain';

export interface StatusMeta {
  label: string;
  tone: 'accent' | 'warning' | 'danger' | 'muted';
  body: string;
}

export const STATUS_META: Record<TransactionStatus, StatusMeta> = {
  INITIATED: {
    label: 'Starting',
    tone: 'warning',
    body: 'This has just been started.',
  },
  PROCESSING: {
    label: 'Processing',
    tone: 'warning',
    body: 'This is going through now.',
  },
  PENDING_PROVIDER: {
    label: 'Pending',
    tone: 'warning',
    body: 'Sent. Waiting for the provider to confirm. This usually takes under a minute.',
  },
  SUCCESS: {
    label: 'Successful',
    tone: 'accent',
    body: 'Done.',
  },
  FAILED: {
    label: 'Failed',
    tone: 'danger',
    body: 'This did not go through. Nothing was taken from your wallet.',
  },
  REVERSED: {
    label: 'Reversed',
    tone: 'muted',
    body: 'This was reversed and the money is back in your wallet.',
  },
  REQUIRES_MANUAL_REVIEW: {
    label: 'On hold',
    tone: 'warning',
    body: 'On hold for review. Support will reach out.',
  },
};

export const NON_TERMINAL_STATUSES: TransactionStatus[] = [
  'INITIATED',
  'PROCESSING',
  'PENDING_PROVIDER',
];

export function isTerminal(status: TransactionStatus): boolean {
  return !NON_TERMINAL_STATUSES.includes(status);
}
