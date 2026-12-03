import { transactionLabel } from '@/constants/services/transactionLabels';
import { AppError } from '@/lib/errors';
import type { TransactionQuery, UpdateProfileBody } from '@/types/domain';

import { getKyc, submitBvn, submitTier2 } from './identity';
import { page, requireAccount, updateAccount } from './state';

async function transactions({ limit, cursor, search, status, type, group, statusGroup }: TransactionQuery = {}) {
  const term = search?.trim().toLowerCase();
  const matchesGroup = (kind: string) => {
    if (group === 'wallet') return kind === 'DEPOSIT' || kind === 'WITHDRAWAL';
    if (group === 'escrow') return kind.startsWith('ESCROW_');
    if (group === 'bills') return kind.startsWith('BILL_');
    return !kind.startsWith('CARD_');
  };
  const rows = requireAccount().transactions.filter((item) =>
    (!status || item.status === status) && (!type || item.type === type) && matchesGroup(item.type)
    && (!statusGroup || ['INITIATED', 'PROCESSING', 'PENDING_PROVIDER', 'REQUIRES_MANUAL_REVIEW'].includes(item.status))
    && (!term || [item.reference, item.type, transactionLabel(item.type), item.beneficiaryName, item.beneficiary]
      .some((value) => value?.toLowerCase().includes(term)))
  );
  const results = page(rows, limit, cursor);
  return { transactions: results.rows, nextCursor: results.nextCursor, totalCount: rows.length };
}

async function transaction(id: string, reference?: string) {
  const item = requireAccount().transactions.find((entry) => entry.id === id || entry.reference === reference);
  if (!item) throw new AppError({ status: 404, code: 'TRANSACTION_NOT_FOUND', message: 'That transaction could not be found.' });
  return item;
}

export const mockAccount = {
  profile: async () => {
    const { profile, profileDetails } = requireAccount();
    return { ...profile, ...profileDetails };
  },
  updateProfile: async (changes: UpdateProfileBody) => updateAccount((account) => {
    if (changes.dateOfBirth !== undefined) account.profileDetails.dateOfBirth = changes.dateOfBirth;
    if (changes.address !== undefined) account.profileDetails.address = changes.address;
    return account.profileDetails;
  }),
  wallets: async () => ({ wallets: requireAccount().wallets.filter((wallet) => wallet.currency === 'NGN') }),
  transactions,
  transaction,
  kyc: getKyc,
  submitBvn,
  submitTier2,
};
