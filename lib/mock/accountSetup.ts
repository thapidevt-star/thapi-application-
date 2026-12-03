import { AppError } from '@/lib/errors';
import type { PayoutAccount } from '@/types/domain/accountSetup';

import { MOCK_ACCOUNT_ID } from './config';
import { withPin } from './operations';
import { reference, requireAccount, updateAccount } from './state';
import type { MockAccount } from './types';

export function getPayouts(account = requireAccount()): PayoutAccount[] {
  if (account.payouts) return account.payouts;
  if (account.profile.id !== MOCK_ACCOUNT_ID) return [];
  return [{
    id: 'payout-001', bankCode: '044', bankName: 'Access Bank',
    accountNumber: '0123456789', accountName: account.profile.firstName + ' ' + account.profile.lastName,
    isDefault: true,
  }];
}

function assignDefault(accounts: PayoutAccount[], id: string) {
  for (const entry of accounts) entry.isDefault = entry.id === id;
}

function setupPayouts(account: MockAccount) {
  account.payouts ??= getPayouts(account);
  return account.payouts;
}

function addPayout(details: Pick<PayoutAccount, 'bankCode' | 'bankName' | 'accountNumber'>, pin: string, key: string) {
  return withPin('payout-add', key, pin, (account) => {
    const payouts = setupPayouts(account);
    if (payouts.length >= 5) throw new AppError({ status: 422, code: 'PAYOUT_LIMIT', message: 'You can keep up to five payout accounts.' });
    if (payouts.some((entry) => entry.accountNumber === details.accountNumber && entry.bankCode === details.bankCode)) {
      throw new AppError({ status: 409, code: 'DUPLICATE_PAYOUT', message: 'This bank account is already saved.' });
    }
    const entry: PayoutAccount = {
      ...details, id: reference('PAYOUT'),
      accountName: account.profile.firstName + ' ' + account.profile.lastName,
      isDefault: payouts.length === 0,
    };
    payouts.push(entry);
    return entry;
  });
}

export const mockPayouts = {
  list: async () => getPayouts(),
  add: addPayout,
  makeDefault: async (id: string) => updateAccount((account) => {
    const payouts = setupPayouts(account);
    if (payouts.some((entry) => entry.id === id)) assignDefault(payouts, id);
  }),
};
