import type { DealMessage } from '@/types/domain/escrow';
import type { DealConversationData } from './useDealChat';

export type ConversationEntry = ({ kind: 'message' } & DealMessage) | {
  kind: 'notice';
  id: string;
  title: string;
  text: string;
  at: string;
};

const chatDay = new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'long', year: 'numeric' });
const chatClock = new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', hour: 'numeric', minute: '2-digit', hour12: true });
const deadlineDay = new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'short' });

export function chatDayLabel(at: string) {
  const date = chatDay.format(new Date(at));
  return date === chatDay.format(new Date()) ? 'Today' : date;
}

export function chatTime(at: string) {
  return chatClock.format(new Date(at));
}

export function chatDeadline(at: string) {
  const date = chatDayLabel(at) === 'Today' ? 'today' : deadlineDay.format(new Date(at));
  return `${date}, ${chatTime(at)}`;
}

export function sameMessageGroup(before?: ConversationEntry, after?: ConversationEntry) {
  return before?.kind === 'message' && after?.kind === 'message' && before.sender === after.sender
    && Date.parse(after.at) - Date.parse(before.at) <= 5 * 60_000
    && chatDayLabel(before.at) === chatDayLabel(after.at);
}

export function conversationEntries({ deal, messages, row }: DealConversationData): ConversationEntry[] {
  const entries: ConversationEntry[] = messages.map((item) => ({ ...item, kind: 'message' }));
  if (!row) return entries;

  entries.push({ kind: 'notice', id: row.id, title: 'Issue reported', text: row.reason, at: row.openedAt });
  for (const entry of [...row.entries].reverse()) {
    if (entry.kind || entry.author === 'Thapi') {
      const title = entry.kind === 'proposal' ? 'Settlement proposal' : entry.kind === 'objection' ? 'Objection submitted' : 'Case update';
      entries.push({ kind: 'notice', id: entry.id, title, text: entry.message, at: entry.at });
    } else {
      entries.push({ kind: 'message', id: entry.id, sender: deal.role, text: entry.message, at: entry.at });
    }
  }
  return entries.sort((first, second) => first.at.localeCompare(second.at));
}
