import { useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { flattenNotifications, useMarkNotificationRead, useNotificationInbox, useUnreadCount } from '@/hooks/useNotifications';
import { routeForNotification } from '@/lib/notifications';
import type { AppNotification } from '@/types/domain';

export function useNotificationsInbox() {
  const theme = useTheme();
  const router = useRouter();
  const query = useNotificationInbox();
  const unread = useUnreadCount();
  const { markRead, markAllRead } = useMarkNotificationRead();

  const rows = useMemo(() => flattenNotifications(query.data?.pages), [query.data?.pages]);

  const open = useCallback(
    (notification: AppNotification) => {
      if (!notification.readAt) markRead.mutate(notification.id);
      router.push(routeForNotification(notification));
    },
    [markRead, router]
  );

  return {
    theme,
    router,
    query,
    unread,
    markAllRead,
    rows,
    open,
  };
}
