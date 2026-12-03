import * as Notifications from 'expo-notifications';

import { safeAsync } from '@/lib/native';
import { kv } from '@/lib/kv';

export const PREVIEW_ALERTS_KEY = 'mock.notifications.enabled';

export async function setBadgeCount(count: number): Promise<void> {
  const enabled = kv.get(PREVIEW_ALERTS_KEY) === 'true';
  await safeAsync('expo-notifications', () => Notifications.setBadgeCountAsync(enabled ? count : 0), false);
}
