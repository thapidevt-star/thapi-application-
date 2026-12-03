const tokens = new Map<string, string>();

export function rememberReceiptToken(reference: string, token: string | null): void {
  if (token) tokens.set(reference, token);
}

export function readReceiptToken(reference: string): string | undefined {
  return tokens.get(reference);
}

export function clearReceiptTokens(): void {
  tokens.clear();
}
