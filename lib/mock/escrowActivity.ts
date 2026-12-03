import type { EscrowDeal } from '@/types/domain/escrow';

import { recordTransfer } from './ledger';
import { dealPricing } from './escrowPricing';
import type { MockAccount } from './types';

export function recordEscrowFunding(account: MockAccount, deal: EscrowDeal) {
  const pricing = dealPricing(deal.amount);
  recordTransfer(account, {
    type: 'ESCROW_HOLD', amount: pricing.principal,
    fees: [{ code: 'ESCROW_BUYER_FEE', label: 'Buyer fee', amount: pricing.buyerFee }],
    beneficiaryName: deal.counterparty, beneficiary: deal.reference,
  });
}

export function recordEscrowOutcome(account: MockAccount, deal: EscrowDeal, released: number) {
  if (released > 0) {
    const pricing = dealPricing(released);
    recordTransfer(account, {
      type: 'ESCROW_RELEASE',
      amount: deal.role === 'seller' ? pricing.sellerNet : released,
      credit: true,
      affectsWallet: deal.role === 'seller',
      beneficiaryName: deal.counterparty,
      beneficiary: deal.reference,
    });
  }

  const remaining = deal.amount - released;
  if (remaining > 0) {
    recordTransfer(account, {
      type: 'ESCROW_REFUND', amount: dealPricing(remaining).buyerTotal,
      credit: true, affectsWallet: deal.role === 'buyer',
      beneficiaryName: deal.counterparty, beneficiary: deal.reference,
    });
  }
}
