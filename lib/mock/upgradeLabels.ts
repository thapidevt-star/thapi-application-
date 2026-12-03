import { DEMO_NOTIFICATIONS } from './fixtures/notifications';
import { MOCK_ACCOUNT_ID, MOCK_EMAIL } from './config';
import { MOCK_PROFILE, virtualAccountFor } from './seed';
import type { MockState } from './types';

const updatedReference = (reference: string) => reference.replace(/^THP-DEMO-/, 'THP-');

export function upgradeStoredLabels(state: MockState): MockState {
  if (state.labelVersion === 2) return state;

  for (const account of Object.values(state.accounts)) {
    const isGuest = account.profile.id === MOCK_ACCOUNT_ID;
    if (isGuest) {
      account.profile.email = MOCK_EMAIL;
      account.profile.firstName = MOCK_PROFILE.firstName;
      account.profile.lastName = MOCK_PROFILE.lastName;
    }

    if (account.virtualAccount) {
      const updated = virtualAccountFor(account.profile);
      account.virtualAccount.bankName = updated.bankName;
      account.virtualAccount.accountName = updated.accountName;
    }

    for (const transaction of account.transactions) {
      transaction.reference = updatedReference(transaction.reference);
      if (transaction.id === 'demo-tx-deposit') {
        transaction.beneficiaryName = MOCK_PROFILE.firstName + ' ' + MOCK_PROFILE.lastName;
      }
    }

    for (const notification of account.notifications) {
      const fixture = DEMO_NOTIFICATIONS.find((entry) => entry.id === notification.id);
      if (fixture) {
        notification.title = fixture.title;
        notification.body = fixture.body;
      }

      const ref = notification.data?.reference;
      if (typeof ref === 'string' && notification.data) {
        const reference = updatedReference(ref);
        const transaction = account.transactions.find((entry) => entry.reference === reference);
        notification.data.reference = reference;
        if (transaction) {
          const credit = transaction.type === 'DEPOSIT';
          notification.title = credit ? 'Wallet credited' : 'Transaction complete';
          notification.body = 'Open the receipt to see the transaction details.';
        }
      }
    }
  }

  state.labelVersion = 2;
  return state;
}
