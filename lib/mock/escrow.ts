import { escrowCopy } from '@/constants/escrowCopy';
import { AppError } from '@/lib/errors';
import type { DealTerms, EscrowDeal } from '@/types/domain/escrow';

import { recordEscrowFunding, recordEscrowOutcome } from './escrowActivity';
import { addDealEvent, findDeal, getEscrow, ensureEscrowRecords } from './escrowRecords';
import { withPin } from './operations';
import { isoNow, reference, updateAccount } from './state';

export type DealAction = 'confirm' | 'start' | 'deliver' | 'cancel' | 'check_funding' | 'check_delivery' | 'check_settlement';

async function create(terms: DealTerms) {
  return updateAccount((account) => {
    const state = ensureEscrowRecords(account);
    const id = reference('DEAL');
    const deal: EscrowDeal = {
      ...terms, id, reference: 'ESC-' + id.slice(-6),
      status: 'awaiting_confirmation', createdAt: isoNow(), events: [],
    };
    addDealEvent(deal, 'Invitation prepared', 'The agreed scope and price are ready for review.');
    state.deals.unshift(deal);
    return deal;
  });
}

async function update(id: string, action: DealAction, note?: string, file?: string) {
  return updateAccount((account) => {
    const deal = findDeal(ensureEscrowRecords(account).deals, id);
    if (action === 'confirm' && ['invited', 'awaiting_confirmation'].includes(deal.status)) {
      deal.status = 'awaiting_funding';
      addDealEvent(deal, 'Terms confirmed', 'The order terms are locked and ready for funding.');
    } else if (action === 'check_funding' && deal.status === 'awaiting_funding' && deal.role === 'seller') {
      deal.status = 'funded';
      addDealEvent(deal, 'Buyer funded the deal', escrowCopy.fundsSecured);
    } else if (action === 'check_delivery' && ['funded', 'in_progress'].includes(deal.status) && deal.role === 'buyer') {
      deal.status = 'delivered';
      deal.deliveryNote = 'The seller marked the order delivered and confirmed the agreed terms were fulfilled.';
      addDealEvent(deal, 'Delivery submitted', 'The order is ready for buyer review.');
    } else if (action === 'check_settlement' && deal.status === 'delivered' && deal.role === 'seller') {
      deal.status = 'released';
      recordEscrowOutcome(account, deal, deal.amount);
      addDealEvent(deal, 'Funds released', 'The buyer accepted delivery and released the funds.');
    } else if (action === 'start' && deal.status === 'funded' && deal.role === 'seller') {
      deal.status = 'in_progress';
      addDealEvent(deal, 'Fulfilment started', 'The seller started work on the agreed terms.');
    } else if (action === 'deliver' && ['funded', 'in_progress'].includes(deal.status) && deal.role === 'seller') {
      deal.status = 'delivered';
      deal.deliveryNote = note;
      deal.deliveryFile = file;
      addDealEvent(deal, 'Delivery submitted', 'The order is ready for buyer review.');
    } else if (action === 'cancel' && ['invited', 'awaiting_confirmation', 'awaiting_funding'].includes(deal.status)) {
      deal.status = 'cancelled';
      addDealEvent(deal, 'Order cancelled', 'The order was closed before funds were held.');
    } else {
      throw new AppError({ status: 409, code: 'DEAL_STATE_CHANGED', message: 'This action is unavailable at the current stage.' });
    }
    return deal;
  });
}

function fund(id: string, pin: string) {
  return withPin('escrow-fund', id, pin, (account) => {
    const deal = findDeal(ensureEscrowRecords(account).deals, id);
    if (deal.status !== 'awaiting_funding' || deal.role !== 'buyer') {
      throw new AppError({ status: 409, code: 'DEAL_STATE_CHANGED', message: 'This order is not ready to fund.' });
    }
    recordEscrowFunding(account, deal);
    deal.status = 'funded';
    addDealEvent(deal, 'Funds secured', escrowCopy.fundsSecured);
    return deal;
  });
}

function release(id: string, pin: string) {
  return withPin('escrow-release', id, pin, (account) => {
    const deal = findDeal(ensureEscrowRecords(account).deals, id);
    if (deal.status !== 'delivered' || deal.role !== 'buyer') {
      throw new AppError({ status: 409, code: 'DEAL_STATE_CHANGED', message: 'This order is not ready to release.' });
    }
    recordEscrowOutcome(account, deal, deal.amount);
    deal.status = 'released';
    addDealEvent(deal, 'Funds released', 'The buyer accepted delivery and the seller was paid.');
    return deal;
  });
}

export const mockEscrow = {
  list: async () => getEscrow().deals,
  get: async (id: string) => findDeal(getEscrow().deals, id),
  create, update, fund, release,
};
