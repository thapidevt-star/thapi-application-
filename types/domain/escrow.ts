export type DealRole = 'buyer' | 'seller';
export type DealChatRole = DealRole | 'thapi';
export type DealChatMode = 'participant' | 'counterparty' | 'specialist';

export type DealAttachmentMime = 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp';

export interface DealAttachment {
  id: string;
  name: string;
  mimeType: DealAttachmentMime;
  size: number;
}

export interface DealMessage {
  id: string;
  sender: DealChatRole;
  text: string;
  at: string;
  attachment?: DealAttachment;
}
export type DealKind = 'product' | 'service';
export type DealStatus =
  | 'invited' | 'awaiting_confirmation' | 'awaiting_funding' | 'funded'
  | 'in_progress' | 'delivered' | 'disputed' | 'released' | 'refunded' | 'cancelled';

export interface DealEvent {
  id: string;
  title: string;
  detail: string;
  at: string;
}

export interface DealTerms {
  title: string;
  description: string;
  kind: DealKind;
  role: DealRole;
  counterparty: string;
  amount: number;
  deadline: string;
}

export interface EscrowDeal extends DealTerms {
  id: string;
  reference: string;
  status: DealStatus;
  createdAt: string;
  deliveryNote?: string;
  deliveryFile?: string;
  caseId?: string;
  events: DealEvent[];
  messages?: DealMessage[];
}

export type CaseStage = 'negotiation' | 'evidence' | 'review' | 'decision' | 'objection' | 'resolved';
export type CaseOutcome = 'release' | 'refund' | 'split';

export interface CaseEntry {
  id: string;
  author: string;
  message: string;
  at: string;
  kind?: 'proposal' | 'objection';
}

export interface EscrowCase {
  id: string;
  reference: string;
  dealId: string;
  reason: string;
  stage: CaseStage;
  openedAt: string;
  deadline: string;
  entries: CaseEntry[];
  attachments: string[];
  outcome?: CaseOutcome;
}
