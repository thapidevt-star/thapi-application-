import type { NotificationCategory, NotificationChannel, NotificationPreferences, NotificationQuery } from '@/types/domain';

import { isoNow, page, requireAccount, updateAccount } from './state';

const DEFAULT_PREFERENCES: NotificationPreferences = {
  TRANSACTION: { email: true, push: true },
  SECURITY: { email: true, push: true },
  SYSTEM: { email: true, push: true },
  BROADCAST: { email: false, push: false },
};

export const mockNotifications = {
  preferences: async () => requireAccount().notificationPreferences ?? DEFAULT_PREFERENCES,
  setPreference: (category: NotificationCategory, channel: NotificationChannel, enabled: boolean) =>
    updateAccount((account) => {
      const preferences = account.notificationPreferences ?? DEFAULT_PREFERENCES;
      const updated = { ...preferences, [category]: { ...preferences[category], [channel]: enabled } };
      account.notificationPreferences = updated;
      return updated;
    }),
  list: async ({ limit, cursor, unreadOnly }: NotificationQuery = {}) => {
    const rows = requireAccount().notifications.filter((item) => !unreadOnly || !item.readAt);
    const result = page(rows, limit, cursor);
    return { notifications: result.rows, nextCursor: result.nextCursor };
  },
  unreadCount: async () => requireAccount().notifications.filter((item) => !item.readAt).length,
  markRead: async (id: string) => updateAccount((account) => {
    const item = account.notifications.find((entry) => entry.id === id);
    if (item) item.readAt ??= isoNow();
    return item ?? null;
  }),
  markAllRead: async () => updateAccount((account) => {
    const unread = account.notifications.filter(({ readAt }) => !readAt);
    const now = isoNow();
    unread.forEach((item) => { item.readAt = now; });
    return { updated: unread.length };
  }),
};
