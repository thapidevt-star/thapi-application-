import { create } from 'zustand';

import { KV_KEYS, kv } from '@/lib/kv';
import type { ColorScheme } from '@/constants/theme';

export type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeState {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

function readStoredPreference(): ThemePreference {
  const stored = kv.get(KV_KEYS.themePreference);
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: readStoredPreference(),
  setPreference: (preference) => {
    kv.set(KV_KEYS.themePreference, preference);
    set({ preference });
  },
}));

export function resolveScheme(
  preference: ThemePreference,
  systemScheme: ColorScheme
): ColorScheme {
  return preference === 'system' ? systemScheme : preference;
}
