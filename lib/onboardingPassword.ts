
const TTL_MS = 15 * 60 * 1000;

let password: string | null = null;
let expiresAt = 0;

export function rememberOnboardingPassword(value: string): void {
  password = value;
  expiresAt = Date.now() + TTL_MS;
}

export function readOnboardingPassword(): string | null {
  if (password === null) return null;

  if (Date.now() >= expiresAt) {
    forgetOnboardingPassword();
    return null;
  }

  return password;
}

export function forgetOnboardingPassword(): void {
  password = null;
  expiresAt = 0;
}
