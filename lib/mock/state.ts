import { randomUUID } from 'expo-crypto';
import { kv } from '@/lib/kv';

import { AppError } from '@/lib/errors';
import { initialEscrowActivity } from './fixtures/escrowActivity';
import { makeState, MOCK_PROFILE } from './seed';
import { upgradeStoredLabels } from './upgradeLabels';
import type { MockAccount, MockState } from './types';

const STORAGE_KEY = 'mock.workspace.v1';
let current: MockState | undefined;

export function readMockState(): MockState {
  if (current) return current;
  const saved = kv.getJSON<MockState>(STORAGE_KEY);
  const legacyLabels = saved && saved.labelVersion !== 2;
  current = saved ? upgradeStoredLabels(saved) : makeState();
  const guest = current.accounts[MOCK_PROFILE.id];
  const needsTier = guest?.profile.kycTier === 'TIER_1';
  const needsActivity = guest && !guest.transactions.some((item) => item.id === 'escrow-activity-1042');
  if (needsTier) guest.profile.kycTier = MOCK_PROFILE.kycTier;
  if (needsActivity) {
    guest.transactions.push(...initialEscrowActivity(new Date().setHours(0, 0, 0, 0)));
    guest.transactions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (saved && (legacyLabels || needsTier || needsActivity)) kv.setJSON(STORAGE_KEY, current);
  return current;
}

export function updateMockState<T>(update: (draft: MockState) => T): T {
  const draft = JSON.parse(JSON.stringify(readMockState())) as MockState;
  const result = update(draft);
  kv.setJSON(STORAGE_KEY, draft);
  current = draft;
  return result;
}

export function activeAccount(state = readMockState()): MockAccount | null {
  return state.activeId ? state.accounts[state.activeId] ?? null : null;
}

export function requireAccount(state = readMockState()): MockAccount {
  const account = activeAccount(state);
  if (!account) throw new AppError({ status: 401, code: 'UNAUTHENTICATED', message: 'Sign in to continue.' });
  return account;
}

export function updateAccount<T>(update: (account: MockAccount) => T): T {
  return updateMockState((draft) => update(requireAccount(draft)));
}

export function reference(prefix: string): string {
  return [prefix, randomUUID()].join('-').toUpperCase();
}

export function isoNow() {
  return new Date().toISOString();
}

export function page<T>(rows: T[], limit = 20, cursor?: string) {
  const offset = Number(cursor) || 0;
  const end = offset + limit;
  return { rows: rows.slice(offset, end), nextCursor: end < rows.length ? String(end) : null };
}
