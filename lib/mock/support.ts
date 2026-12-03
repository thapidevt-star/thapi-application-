import { activeAccount, isoNow, reference, updateAccount } from './state';

export function latestSupportReference() {
  const account = activeAccount();
  return account?.supportTickets?.[0]?.reference ?? account?.transactions[0]?.reference ?? null;
}

export function saveSupportTicket(message: string) {
  return updateAccount((account) => {
    const ticket = { reference: reference('SUPPORT'), message, createdAt: isoNow() };
    (account.supportTickets ??= []).unshift(ticket);
    return ticket;
  });
}
