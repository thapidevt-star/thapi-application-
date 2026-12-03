import { MOCK_ACCOUNT_ID } from './config';
import { activeAccount, readMockState, updateMockState } from './state';
import type { Profile } from '@/types/domain';

export function currentProfile(): Profile | null {
  return activeAccount()?.profile ?? null;
}

export function startLocalSession(profileId: string): Profile | null {
  const profile = readMockState().accounts[profileId]?.profile;
  if (!profile) return null;
  updateMockState((draft) => { draft.activeId = profileId; });
  return profile;
}

export function startDemoSession(): Profile | null {
  return startLocalSession(MOCK_ACCOUNT_ID);
}

export function endLocalSession() {
  updateMockState((draft) => { draft.activeId = null; });
}
