
const WEIGHTS = [3, 7, 3, 3, 7, 3, 3, 7, 3, 3, 7, 3];

const DIGITS_ONLY = /^\d+$/;

export function looksLikePhoneAccount(accountNumber: string): boolean {
  return /^[789][01]\d{8}$/.test(accountNumber);
}

export function isNubanForBank(accountNumber: string, cbnCode: string): boolean {
  if (accountNumber.length !== 10 || !DIGITS_ONLY.test(accountNumber)) return false;
  if (cbnCode.length !== 3 || !DIGITS_ONLY.test(cbnCode)) return false;

  const body = `${cbnCode}${accountNumber.slice(0, 9)}`;

  let sum = 0;
  for (let i = 0; i < WEIGHTS.length; i += 1) {
    sum += Number(body[i]) * WEIGHTS[i];
  }

  const check = (10 - (sum % 10)) % 10;
  return check === Number(accountNumber[9]);
}
