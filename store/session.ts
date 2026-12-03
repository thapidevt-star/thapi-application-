import { create } from 'zustand';

import { clearReceiptTokens } from '@/lib/receiptTokens';
import { forgetOnboardingPassword } from '@/lib/onboardingPassword';
import { KV_KEYS, kv } from '@/lib/kv';
import { setBadgeCount } from '@/lib/notifications/badge';
import { currentProfile, endLocalSession, startDemoSession, startLocalSession } from '@/lib/mock/session';
import { resetQueryCache } from '@/lib/query/client';
import type { KycTier, Profile } from '@/types/domain';

export type SessionStatus = 'loading' | 'signedOut' | 'signedIn';

interface SessionState {
  status: SessionStatus;
  user: Profile | null;
  bootstrap: () => void;
  enterDemo: () => boolean;
  adopt: (session: { user: Profile }) => Promise<void>;
  setUser: (user: Profile) => void;
  markPinSet: () => void;
  markKycTier: (tier: KycTier) => void;
  signOut: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set) => ({
  status: 'loading',
  user: null,

  bootstrap: () => {
    const user = currentProfile();
    set({ status: user ? 'signedIn' : 'signedOut', user });
  },

  enterDemo: () => {
    const user = startDemoSession();
    if (!user) return false;
    kv.set(KV_KEYS.onboardingSeen, 'true');
    resetQueryCache();
    set({ status: 'signedIn', user });
    return true;
  },

  adopt: async ({ user }) => {
    const profile = startLocalSession(user.id);
    if (!profile) throw new Error('Local profile was not found.');
    resetQueryCache();
    set({ status: 'signedIn', user: profile });
  },

  setUser: (user) => set({ user }),

  markPinSet: () => set((state) => state.user ? { user: { ...state.user, hasPin: true } } : {}),

  markKycTier: (tier) => set((state) => state.user ? { user: { ...state.user, kycTier: tier } } : {}),

  signOut: async () => {
    endLocalSession();
    resetQueryCache();
    void setBadgeCount(0);
    forgetOnboardingPassword();
    clearReceiptTokens();
    set({ status: 'signedOut', user: null });
  },
}));

export const selectUser = (state: SessionState) => state.user;
export const selectStatus = (state: SessionState) => state.status;
