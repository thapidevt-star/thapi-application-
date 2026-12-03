
const TTL_MS = 10 * 60 * 1000;

export interface PasswordResetGrantState {
  identifier: string;
  resetToken: string;
}

let grant: PasswordResetGrantState | null = null;
let expiresAt = 0;

export function rememberResetGrant(identifier: string, resetToken: string): void {
  grant = { identifier, resetToken };
  expiresAt = Date.now() + TTL_MS;
}

export function readResetGrant(): PasswordResetGrantState | null {
  if (grant === null) return null;

  if (Date.now() >= expiresAt) {
    forgetResetGrant();
    return null;
  }

  return grant;
}

export function forgetResetGrant(): void {
  grant = null;
  expiresAt = 0;
}
