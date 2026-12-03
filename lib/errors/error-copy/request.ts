import { CLIENT_CODES, type ErrorCopy } from '../errorMetadata';

export const requestErrorCopy: Record<string, ErrorCopy> = {
  RATE_LIMITED: {
    title: 'Too many tries',
    body: 'Wait a moment before trying that again.',
    retryable: false,
  },

  VALIDATION_ERROR: {
    title: 'Check the details',
    body: 'Something in that form is not right. The fields with a problem are marked.',
    retryable: false,
  },

  [CLIENT_CODES.network]: {
    title: 'No connection',
    body: 'Your device is not reaching Thapi. Check your connection and try again.',
    retryable: true,
  },

  [CLIENT_CODES.offline]: {
    title: 'You are offline',
    body: 'Reconnect to continue. Nothing has been sent.',
    retryable: true,
  },

  [CLIENT_CODES.timeout]: {
    title: 'That took too long',
    body: 'We did not get an answer in time.',
    retryable: true,
  },

  [CLIENT_CODES.malformed]: {
    title: 'Something answered wrong',
    body: 'That did not come back the way it should have. Try again.',
    retryable: true,
  },

  CONFLICT: {
    title: 'Already linked',
    body: 'That is already linked to another account.',
    retryable: false,
  },

  PROVIDER_UNCONFIGURED: {
    title: 'Not available right now',
    body: 'This is not set up in this environment yet. Try again later.',
    retryable: false,
  },

  PROVIDER_ERROR: {
    title: 'The provider could not complete this',
    body: 'Nothing has left your wallet. Try again shortly.',
    retryable: true,
  },

  PROVIDER_TIMEOUT: {
    title: 'The provider did not answer',
    body: 'If anything was taken it will be returned automatically. Check your history before paying again.',
    retryable: false,
    actionLabel: 'See history',
  },

  PROVIDER_CIRCUIT_OPEN: {
    title: 'This service is paused',
    body: 'We have stopped sending to this provider while they recover. Try again later.',
    retryable: false,
  },

  SERVICE_IN_MAINTENANCE: {
    title: 'This biller is down for maintenance',
    body: 'Try a different one, or come back shortly.',
    retryable: false,
  },

  SERVICE_UNAVAILABLE: {
    title: 'Temporarily unavailable',
    body: 'This is paused right now. Nothing has been charged.',
    retryable: true,
  },
};
