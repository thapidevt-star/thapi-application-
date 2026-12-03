import { AppError } from '@/lib/errors';
import type { DealStatus, EscrowDeal } from '@/types/domain/escrow';

import { MOCK_ACCOUNT_ID } from './config';
import { initialCases, initialDeals } from './fixtures/escrow';
import { isoNow, reference, requireAccount } from './state';
import type { MockAccount } from './types';

const VAULT_STATUSES: ReadonlySet<DealStatus> = new Set(['funded', 'in_progress', 'delivered', 'disputed']);

export function getEscrow(account: MockAccount = requireAccount()) {
  if (account.escrow) return account.escrow;
  if (account.profile.id !== MOCK_ACCOUNT_ID) return { deals: [], cases: [] };
  const now = Date.parse(account.profile.createdAt) || Date.now();
  const anchor = Math.max(now, new Date().setHours(0, 0, 0, 0));
  return { deals: initialDeals(anchor), cases: initialCases(anchor) };
}

export function ensureEscrowRecords(account: MockAccount) {
  account.escrow ??= getEscrow(account);
  return account.escrow;
}

export function vaultPrincipal(deals: EscrowDeal[]) {
  return deals.reduce((total, deal) =>
    deal.role === 'buyer' && VAULT_STATUSES.has(deal.status) ? total + deal.amount : total, 0
  );
}

export function findDeal(deals: EscrowDeal[], id: string) {
  const deal = deals.find((entry) => entry.id === id);
  if (!deal) throw new AppError({ status: 404, code: 'DEAL_NOT_FOUND', message: 'This deal could not be found.' });
  return deal;
}

export function addDealEvent(deal: EscrowDeal, title: string, detail: string) {
  deal.events.unshift({ id: reference('EVENT'), title, detail, at: isoNow() });
}
