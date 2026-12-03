import type { Href } from 'expo-router';
import type { BadgeTone } from '@/components/ui/Badge';
import type { CaseStage, DealStatus } from '@/types/domain/escrow';
export { CLOSED_DEAL_STATUSES as CLOSED_STATUSES } from '@/utils/deals';

export const DEAL_STATUS: Record<DealStatus, { label: string; tone: BadgeTone }> = {
  invited: { label: 'Invited', tone: 'neutral' },
  awaiting_confirmation: { label: 'Review terms', tone: 'warning' },
  awaiting_funding: { label: 'Awaiting funds', tone: 'warning' },
  funded: { label: 'Funded', tone: 'accent' },
  in_progress: { label: 'In progress', tone: 'accent' },
  delivered: { label: 'Delivered', tone: 'accent' },
  disputed: { label: 'Disputed', tone: 'danger' },
  released: { label: 'Released', tone: 'muted' },
  refunded: { label: 'Refunded', tone: 'muted' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
};

export const CASE_STAGE: Record<CaseStage, string> = {
  negotiation: 'Negotiation', evidence: 'Evidence requested', review: 'Under review',
  decision: 'Decision ready', objection: 'Objection under review', resolved: 'Resolved',
};

export function dealDate(value: string) {
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric', month: 'short', timeZone: 'Africa/Lagos',
  }).format(new Date(value));
}

export function dealHref(id: string) {
  return { pathname: '/escrow/[id]', params: { id } } as const;
}

export function caseHref(id: string) {
  return { pathname: '/escrow/disputes/[id]', params: { id } } as const;
}

export function dealChatHref(id: string): Href {
  return { pathname: '/escrow/messages/[id]', params: { id } } as Href;
}

export const disputeDeskHref = '/escrow/admin' as Href;

export function deskChatHref(id: string): Href {
  return { pathname: '/escrow/admin/[id]', params: { id } } as Href;
}
