export const TRANSACTION_PIN_LENGTH = 4;
export const PIN_MAX_LENGTH = 6;

export function transactionPinError(pin: string): string | null {
  return pin.length === TRANSACTION_PIN_LENGTH && !/\D/.test(pin)
    ? null
    : 'Enter a four-digit PIN.';
}
