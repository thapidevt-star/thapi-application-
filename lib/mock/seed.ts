import { DEMO_NOTIFICATIONS } from '@/lib/mock/fixtures/notifications';
import { DEMO_TRANSACTIONS, DEMO_WALLETS } from '@/lib/mock/fixtures/wallets';
import type { Profile, VirtualAccount } from '@/types/domain';

import { MOCK_ACCOUNT_ID, MOCK_EMAIL } from './config';
import type { MockAccount, MockState } from './types';

export const MOCK_PROFILE: Profile = {
  id: MOCK_ACCOUNT_ID,
  email: MOCK_EMAIL,
  phone: '08000000000',
  firstName: 'Amina',
  lastName: 'Bello',
  status: 'ACTIVE',
  kycTier: 'TIER_2',
  emailVerified: true,
  phoneVerified: true,
  hasPin: true,
  twoFactorEnabled: false,
  createdAt: '2026-01-15T09:00:00.000Z',
};

export function virtualAccountFor(profile: Profile): VirtualAccount {
  return {
    accountNumber: '0001234567',
    bankName: 'Thapi Bank',
    accountName: [profile.firstName, profile.lastName].join(' '),
    status: 'ACTIVE',
  };
}

export function makeAccount(profile: Profile, passwordHash: string | null): MockAccount {
  const seeded = profile.id === MOCK_ACCOUNT_ID;
  return {
    profile: { ...profile },
    passwordHash,
    profileDetails: {},
    wallets: seeded ? DEMO_WALLETS.map((wallet) => ({ ...wallet })) : DEMO_WALLETS.map((wallet) => {
      const zero = { amount: 0, currency: wallet.currency };
      return { ...wallet, balance: zero, heldBalance: zero, lockedBalance: zero, availableBalance: zero };
    }),
    transactions: seeded ? [...DEMO_TRANSACTIONS] : [],
    kycSubmissions: seeded ? [{
      targetTier: 'TIER_1',
      status: 'APPROVED',
      submittedAt: '2026-05-18T09:45:00.000Z',
      rejectionReason: null,
    }, {
      targetTier: 'TIER_2', status: 'APPROVED', submittedAt: '2026-05-18T10:00:00.000Z', rejectionReason: null,
    }] : [],
    virtualAccount: seeded ? virtualAccountFor(profile) : null,
    notifications: seeded ? [...DEMO_NOTIFICATIONS] : [DEMO_NOTIFICATIONS[1]],
  };
}

export function makeState(): MockState {
  return { labelVersion: 2, activeId: null, accounts: { [MOCK_ACCOUNT_ID]: makeAccount(MOCK_PROFILE, null) } };
}
