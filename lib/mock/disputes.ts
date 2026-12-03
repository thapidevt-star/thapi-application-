import { escrowCopy } from '@/constants/escrowCopy';
import { AppError } from '@/lib/errors';
import type { CaseOutcome, EscrowCase } from '@/types/domain/escrow';
import { canReportDeal } from '@/utils/deals';

import { recordEscrowOutcome } from './escrowActivity';
import { addDealEvent, findDeal, getEscrow, ensureEscrowRecords } from './escrowRecords';
import { isoNow, reference, requireAccount, updateAccount } from './state';

const HOUR = 3_600_000;

function findCase(cases: EscrowCase[], id: string) {
  const row = cases.find((entry) => entry.id === id);
  if (!row) throw new AppError({ status: 404, code: 'CASE_NOT_FOUND', message: 'This dispute could not be found.' });
  return row;
}

export type DisputeAction =
  | { type: 'attach'; name: string }
  | { type: 'proposal'; outcome: CaseOutcome }
  | { type: 'escalate' | 'submit_evidence' | 'check_review' | 'finalize' }
  | { type: 'object'; message: string };

async function open(dealId: string, reason: string, message: string) {
  return updateAccount((account) => {
    const records = ensureEscrowRecords(account);
    const deal = findDeal(records.deals, dealId);
    if (deal.caseId) return findCase(records.cases, deal.caseId);
    if (!canReportDeal(deal.status)) {
      throw new AppError({ status: 409, code: 'DEAL_STATE_CHANGED', message: 'This order cannot be disputed at its current stage.' });
    }
    const id = reference('CASE');
    const row: EscrowCase = {
      id, dealId, reference: 'DSP-' + id.slice(-6), reason, stage: 'negotiation',
      openedAt: isoNow(), deadline: new Date(Date.now() + 12 * HOUR).toISOString(),
      entries: [], attachments: [],
    };
    addEntry(row, account.profile.firstName, message);
    deal.caseId = id;
    deal.status = 'disputed';
    addDealEvent(deal, 'Issue reported', escrowCopy.fundsUnderReview);
    records.cases.unshift(row);
    return row;
  });
}

function addEntry(row: EscrowCase, author: string, message: string, kind?: EscrowCase['entries'][number]['kind']) {
  row.entries.unshift({ id: reference('MESSAGE'), at: isoNow(), author, message, kind });
}

async function update(id: string, action: DisputeAction) {
  return updateAccount((account) => {
    const records = ensureEscrowRecords(account);
    const row = findCase(records.cases, id);
    const deal = findDeal(records.deals, row.dealId);
    const { type } = action;
    const isReview = row.stage === 'review' || row.stage === 'objection';

    if (type === 'attach' && row.stage === 'evidence') {
      row.attachments.push(action.name);
    } else if (type === 'proposal' && row.stage === 'negotiation') {
      const label = { release: 'Release to seller', refund: 'Refund buyer', split: 'Split the amount' }[action.outcome];
      addEntry(row, account.profile.firstName, label, 'proposal');
    } else if (type === 'escalate' && row.stage === 'negotiation') {
      row.stage = 'evidence';
      row.deadline = new Date(Date.now() + 24 * HOUR).toISOString();
      addEntry(row, 'Thapi', 'Thapi was asked to help. Both parties can submit evidence for review.');
    } else if (type === 'submit_evidence' && row.stage === 'evidence') {
      row.stage = 'review';
      row.deadline = new Date(Date.now() + 48 * HOUR).toISOString();
      addEntry(row, 'Thapi', 'Evidence received. A dispute specialist is reviewing the order.');
    } else if (type === 'check_review' && isReview) {
      row.outcome = row.stage === 'objection' ? 'split' : 'refund';
      row.stage = 'decision';
      row.deadline = new Date(Date.now() + 24 * HOUR).toISOString();
      addEntry(row, 'Thapi', 'The evidence and order terms were reviewed. The breakdown is available below.');
    } else if (type === 'object' && row.stage === 'decision' && !row.entries.some(isCaseObjection)) {
      row.stage = 'objection';
      row.deadline = new Date(Date.now() + 48 * HOUR).toISOString();
      addEntry(row, account.profile.firstName, action.message, 'objection');
    } else if (type === 'finalize' && row.stage === 'decision' && row.outcome) {
      const released = row.outcome === 'release' ? deal.amount : row.outcome === 'split' ? Math.floor(deal.amount / 2) : 0;
      recordEscrowOutcome(account, deal, released);
      deal.status = released > 0 ? 'released' : 'refunded';
      row.stage = 'resolved';
      addEntry(row, 'Thapi', 'Settlement recorded. View the transaction receipt in Activity.');
      addDealEvent(deal, 'Dispute resolved', 'The funds have been settled according to the final decision.');
    } else {
      throw new AppError({ status: 409, code: 'CASE_STATE_CHANGED', message: 'This action is unavailable at the current stage.' });
    }
    return row;
  });
}

export function isCaseObjection(entry: EscrowCase['entries'][number]) {
  return entry.kind === 'objection' || entry.message.startsWith('Objection:');
}

export const mockDisputes = {
  open, update,
  get: async (id: string) => findCase(getEscrow(requireAccount()).cases, id),
};
