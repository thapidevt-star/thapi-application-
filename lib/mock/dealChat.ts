import { AppError } from '@/lib/errors';
import type { DealAttachment, DealChatMode, DealMessage, EscrowCase } from '@/types/domain/escrow';
import { canThapiReply, CLOSED_DEAL_STATUSES, DEAL_MESSAGE_LIMIT, otherDealRole } from '@/utils/deals';

import { MOCK_ACCOUNT_ID } from './config';
import { ensureEscrowRecords, findDeal, getEscrow } from './escrowRecords';
import { seededDealMessages } from './fixtures/dealMessages';
import { isoNow, reference, requireAccount, updateAccount } from './state';
import type { MockAccount } from './types';

function assertGuest(account: MockAccount) {
  if (account.profile.id !== MOCK_ACCOUNT_ID) {
    throw new AppError({ status: 403, code: 'DEAL_DESK_FORBIDDEN', message: 'This workspace is available in the guest demo.' });
  }
}

function messageScreen(dealId: string) {
  return `/escrow/messages/${dealId}`;
}

function unreadMessages(account: MockAccount, dealId: string) {
  const screen = messageScreen(dealId);
  return account.notifications.filter((item) => item.screen === screen && !item.readAt);
}

async function get(dealId: string) {
  const account = requireAccount();
  const { deals, cases } = getEscrow(account);
  const deal = findDeal(deals, dealId);
  const row = cases.find((item) => item.id === deal.caseId);
  const names = {
    [deal.role]: [account.profile.firstName, account.profile.lastName].filter(Boolean).join(' '),
    [otherDealRole(deal.role)]: deal.counterparty,
    thapi: 'Thapi',
  };
  return { deal, row, names, messages: deal.messages ?? seededDealMessages(deal), unread: unreadMessages(account, dealId).length };
}

async function send(dealId: string, text: string, mode: DealChatMode, attachment?: DealAttachment) {
  const body = text.trim();
  if ((!body && !attachment) || body.length > DEAL_MESSAGE_LIMIT) {
    throw new AppError({ status: 400, code: 'INVALID_DEAL_MESSAGE', message: 'Write a message or attach a file to send.' });
  }

  return updateAccount((account) => {
    if (mode !== 'participant') assertGuest(account);
    const { deals, cases } = ensureEscrowRecords(account);
    const deal = findDeal(deals, dealId);
    const row = cases.find((item) => item.id === deal.caseId);
    if (CLOSED_DEAL_STATUSES.includes(deal.status) || row?.stage === 'resolved') {
      throw new AppError({ status: 409, code: 'DEAL_CHAT_CLOSED', message: 'This Deal is closed. The conversation is read-only.' });
    }
    if (mode === 'specialist' && !canThapiReply(row?.stage)) {
      throw new AppError({ status: 403, code: 'DEAL_NOT_ESCALATED', message: 'Thapi can reply once the dispute is escalated.' });
    }
    const sender = mode === 'specialist' ? 'thapi' : mode === 'counterparty' ? otherDealRole(deal.role) : deal.role;
    const message: DealMessage = { id: reference('MESSAGE'), sender, text: body, at: isoNow(), attachment };
    deal.messages ??= seededDealMessages(deal);
    deal.messages.push(message);

    if (sender !== deal.role) {
      account.notifications.unshift({
        id: message.id,
        category: 'SYSTEM',
        title: sender === 'thapi' ? 'Thapi replied' : `New message from ${deal.counterparty}`,
        body: deal.title,
        screen: messageScreen(dealId),
        data: null,
        readAt: null,
        createdAt: message.at,
      });
    }
  });
}

async function read(dealId: string) {
  if (!unreadMessages(requireAccount(), dealId).length) return;
  updateAccount((account) => {
    const now = isoNow();
    for (const item of unreadMessages(account, dealId)) item.readAt = now;
  });
}

async function listCases() {
  const account = requireAccount();
  assertGuest(account);
  const { cases, deals } = getEscrow(account);
  const dealsById = new Map(deals.map((deal) => [deal.id, deal]));
  return cases.filter((row) => row.stage !== 'negotiation').flatMap((row: EscrowCase) => {
    const deal = dealsById.get(row.dealId);
    return deal ? [{ row, deal }] : [];
  });
}

export const mockDealChat = { get, send, read, listCases };
