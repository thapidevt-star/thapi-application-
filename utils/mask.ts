
export function groupPan(pan: string): string {
  const digits = pan.replace(/\D/g, '');
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 4) groups.push(digits.slice(i, i + 4));
  return groups.join(' ');
}

const PENDING_LAST_FOUR = '0000';

export function isPendingLastFour(lastFour: string): boolean {
  return lastFour === PENDING_LAST_FOUR;
}

export function maskedPan(lastFour: string): string {
  return `•••• •••• •••• ${isPendingLastFour(lastFour) ? '••••' : lastFour}`;
}

export function shortMaskedPan(lastFour: string): string {
  return `•••• ${isPendingLastFour(lastFour) ? '••••' : lastFour}`;
}

export function cardEndingPhrase(lastFour: string): string {
  return isPendingLastFour(lastFour) ? 'the card being issued' : `the card ending ${lastFour}`;
}

const PENDING_BRAND = 'UNKNOWN';

export function isPendingBrand(brand: string | undefined): boolean {
  return !brand || brand === PENDING_BRAND;
}

export function cardBrandLabel(brand: string | undefined): string {
  return isPendingBrand(brand) ? 'Card' : (brand as string);
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\s/g, '');
  if (digits.length < 7) return digits;
  return `${digits.slice(0, 3)}${'*'.repeat(digits.length - 7)}${digits.slice(-4)}`;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain || local.length < 2) return email;
  const visible = local.length > 2 ? `${local[0]}${'*'.repeat(local.length - 2)}${local.at(-1)}` : `${local[0]}*`;
  return `${visible}@${domain}`;
}

export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length < 7) return accountNumber;
  return `${accountNumber.slice(0, 3)}${'*'.repeat(accountNumber.length - 6)}${accountNumber.slice(-3)}`;
}

export function initials(firstName?: string, lastName?: string): string {
  const a = firstName?.trim()?.[0] ?? '';
  const b = lastName?.trim()?.[0] ?? '';
  const combined = `${a}${b}`.toUpperCase();
  return combined.length > 0 ? combined : '·';
}

export function titleCaseName(name: string): string {
  return name
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
