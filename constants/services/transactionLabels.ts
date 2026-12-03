const TYPE_LABELS: Record<string, string> = {
  ESCROW_HOLD: 'Deal funded',
  ESCROW_RELEASE: 'Funds released',
  ESCROW_REFUND: 'Deal refund',
  BILL_AIRTIME: 'Airtime',
  BILL_DATA: 'Data',
  BILL_ELECTRICITY: 'Electricity',
  BILL_CABLE: 'Cable TV',
  BILL_BETTING: 'Betting top-up',
  BILL_EDUCATION: 'Exam PIN',
  GIFTCARD_PURCHASE: 'Gift card',
  GIFTCARD_SALE: 'Gift card sold',
};

export function transactionLabel(type: string): string {
  const named = TYPE_LABELS[type.toUpperCase()];
  if (named) return named;

  return type
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
    .replace(/^\w/, (char) => char.toUpperCase());
}
