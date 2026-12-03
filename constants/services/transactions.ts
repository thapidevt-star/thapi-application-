import { ArrowDownLeft, ArrowUpRight, LockKeyhole, Dices, Gift, GraduationCap, Landmark, Lightbulb, Phone, Receipt, Signal, Tv, type LucideIcon } from 'lucide-react-native';

export function transactionGlyph(type: string): LucideIcon {
  const key = type.toUpperCase();
  switch (key) {
    case 'BILL_AIRTIME':
      return Phone;
    case 'BILL_DATA':
      return Signal;
    case 'BILL_ELECTRICITY':
      return Lightbulb;
    case 'BILL_CABLE':
      return Tv;
    case 'BILL_BETTING':
      return Dices;
    case 'BILL_EDUCATION':
      return GraduationCap;
    case 'GIFTCARD_PURCHASE':
    case 'GIFTCARD_SALE':
      return Gift;
    case 'DEPOSIT':
      return ArrowDownLeft;
    case 'WITHDRAWAL':
      return ArrowUpRight;
    case 'ESCROW_HOLD':
      return LockKeyhole;
    case 'ESCROW_RELEASE':
      return ArrowUpRight;
    case 'ESCROW_REFUND':
      return ArrowDownLeft;
  }

  if (key.includes('AIRTIME')) return Phone;
  if (key.includes('DATA')) return Signal;
  if (key.includes('ELECTRIC') || key.includes('POWER')) return Lightbulb;
  if (key.includes('CABLE') || key.includes('TV')) return Tv;
  if (key.includes('BETTING') || key.includes('BOOKMAKER')) return Dices;
  if (key.includes('EDUCATION') || key.includes('EXAM') || key.includes('WAEC') || key.includes('JAMB')) {
    return GraduationCap;
  }
  if (key.includes('GIFTCARD') || key.includes('GIFT_CARD')) return Gift;
  if (key.includes('WITHDRAW') || key.includes('PAYOUT') || key.includes('TRANSFER')) return ArrowUpRight;
  if (key.includes('DEPOSIT') || key.includes('FUNDING') || key.includes('CREDIT')) return ArrowDownLeft;
  if (key.includes('BANK')) return Landmark;
  return Receipt;
}

const CREDIT_TYPES = new Set(['DEPOSIT', 'ESCROW_REFUND', 'GIFTCARD_SALE']);

const DEBIT_TYPES = new Set([
  'BILL_AIRTIME',
  'BILL_DATA',
  'BILL_ELECTRICITY',
  'BILL_CABLE',
  'BILL_BETTING',
  'BILL_EDUCATION',
  'WITHDRAWAL',
  'ESCROW_HOLD',
  'ESCROW_RELEASE',
  'GIFTCARD_PURCHASE',
]);

export function transactionDirection(type: string): 'credit' | 'debit' {
  const key = type.toUpperCase();
  if (CREDIT_TYPES.has(key)) return 'credit';
  if (DEBIT_TYPES.has(key)) return 'debit';

  if (key.includes('DEPOSIT') || key.includes('CREDIT') || key.includes('REFUND') || key.includes('REVERSAL')) {
    return 'credit';
  }
  return 'debit';
}

