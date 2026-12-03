import { Platform } from 'react-native';
import { createMMKV } from 'react-native-mmkv';

interface KvBackend {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  remove(key: string): boolean;
}

function createMemoryBackend(): KvBackend {
  const map = new Map<string, string>();
  return {
    getString: (key) => map.get(key),
    set: (key, value) => void map.set(key, value),
    remove: (key) => map.delete(key),
  };
}

const isServer = Platform.OS === 'web' && typeof window === 'undefined';

function createBackend(): KvBackend {
  if (isServer) return createMemoryBackend();
  try {
    return createMMKV({ id: 'thapi.prefs' });
  } catch {
    return createMemoryBackend();
  }
}

const backend = createBackend();

export const kv = {
  get(key: string): string | undefined {
    return backend.getString(key);
  },
  set(key: string, value: string): void {
    backend.set(key, value);
  },
  remove(key: string): void {
    backend.remove(key);
  },
  getJSON<T>(key: string): T | undefined {
    const raw = backend.getString(key);
    if (raw === undefined) return undefined;
    try {
      return JSON.parse(raw) as T;
    } catch {
      backend.remove(key);
      return undefined;
    }
  },
  setJSON(key: string, value: unknown): void {
    backend.set(key, JSON.stringify(value));
  },
};

export const KV_KEYS = {
  themePreference: 'pref.theme',
  onboardingSeen: 'pref.onboardingSeen',
  appLockEnabled: 'pref.appLock',
  balanceHidden: 'pref.balanceHidden',
  pushSound: 'pref.pushSound',
} as const;
