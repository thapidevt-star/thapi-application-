import { type ErrorCopy } from '../errorMetadata';

export const accountErrorCopy: Record<string, ErrorCopy> = {
  PIN_LOCKED: {
    title: 'Your PIN is locked',
    body: 'Five wrong attempts locks the PIN for thirty minutes. You can still use the rest of the app.',
    retryable: false,
  },

  INVALID_PIN: {
    title: 'That PIN is not right',
    body: 'Check the digits and try again. Five wrong attempts locks the PIN for thirty minutes.',
    retryable: true,
    actionLabel: 'Try again',
  },

  KYC_REQUIRED: {
    title: 'Verification needed first',
    body: 'Verify your identity to unlock this.',
    retryable: false,
    actionLabel: 'Verify now',
  },

  INVALID_CREDENTIALS: {
    title: 'Those details are not correct',
    body: 'Check your email or phone and your password, then try again.',
    retryable: true,
  },

  UNAUTHENTICATED: {
    title: 'Sign in to continue',
    body: 'Your session is not active. Sign in again.',
    retryable: false,
  },

  TOKEN_INVALID: {
    title: 'Sign in again',
    body: 'Your session is not valid any more. Sign in to continue.',
    retryable: false,
  },

  TOKEN_REUSE_DETECTED: {
    title: 'Your session ended',
    body: 'For your security we ended every session on this account. Sign in again.',
    retryable: false,
  },

  TOKEN_EXPIRED: {
    title: 'One moment',
    body: 'Renewing your session.',
    retryable: true,
  },

  SESSION_REVOKED: {
    title: 'Your session ended',
    body: 'You were signed out — either from another device, or because the password changed.',
    retryable: false,
  },

  ACCOUNT_LOCKED: {
    title: 'Account locked',
    body: 'Too many failed sign-ins. The wait gets longer each time, so give it a few minutes.',
    retryable: false,
  },

  REAUTH_REQUIRED: {
    title: 'Confirm your password',
    body: 'That password is not right. Enter it again to authorise this change.',
    retryable: true,
  },

  ACCOUNT_FROZEN: {
    title: 'This account is frozen',
    body: 'Contact support to get it reopened.',
    retryable: false,
  },

  EMAIL_NOT_VERIFIED: {
    title: 'Verify your email first',
    body: 'Enter the code we emailed you to unlock this.',
    retryable: false,
    actionLabel: 'Verify email',
  },

  OTP_INVALID: {
    title: 'That code is not right',
    body: 'Check the digits and try again.',
    retryable: true,
    actionLabel: 'Try again',
  },

  OTP_EXPIRED: {
    title: 'That code expired',
    body: 'Codes last 10 minutes. Send a new one.',
    retryable: false,
    actionLabel: 'Resend code',
  },

  OTP_ALREADY_USED: {
    title: 'That code was already used',
    body: 'Send a new one and enter that instead.',
    retryable: false,
    actionLabel: 'Resend code',
  },

  PIN_NOT_SET: {
    title: 'Set a PIN first',
    body: 'You need a transaction PIN before you can move money.',
    retryable: false,
    actionLabel: 'Set a PIN',
  },

  PIN_INVALID: {
    title: 'That PIN is not right',
    body: 'Check the digits and try again. Five wrong attempts locks it for thirty minutes.',
    retryable: true,
    actionLabel: 'Try again',
  },

  KYC_TIER_INSUFFICIENT: {
    title: 'Verification needed first',
    body: 'Verify your identity to unlock this.',
    retryable: false,
    actionLabel: 'Verify now',
  },

  KYC_PENDING_REVIEW: {
    title: 'Still in review',
    body: 'Your verification is with a reviewer. We will let you know when it is approved.',
    retryable: false,
  },

  BVN_VERIFICATION_FAILED: {
    title: 'We could not verify that BVN',
    body: 'Check the number, and that the name and date of birth on your account match your bank records.',
    retryable: false,
    actionLabel: 'Try again',
  },
};
