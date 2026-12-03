import type { CaseStage, DealRole, DealStatus } from '@/types/domain/escrow';

export const CLOSED_DEAL_STATUSES: readonly DealStatus[] = ['released', 'refunded', 'cancelled'];
export const DEAL_MESSAGE_LIMIT = 1000;

export function canReportDeal(status: DealStatus) {
  return status === 'funded' || status === 'in_progress' || status === 'delivered';
}

export function canThapiReply(stage: CaseStage | undefined) {
  return Boolean(stage && stage !== 'negotiation' && stage !== 'resolved');
}

export function otherDealRole(role: DealRole): DealRole {
  return role === 'buyer' ? 'seller' : 'buyer';
}
