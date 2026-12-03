import { useCallback } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mockNotifications } from '@/lib/mock/notifications';
import { setBadgeCount } from '@/lib/notifications';
import { STALE } from '@/lib/query/client';
import { queryKeys } from '@/lib/query/keys';
import { useSession } from './useSession';
import type { AppNotification } from '@/types/domain';

export function useNotificationInbox(unreadOnly = false) {
  const { isSignedIn } = useSession();

  return useInfiniteQuery({
    queryKey: queryKeys.notifications.list(unreadOnly),
    queryFn: ({ pageParam }) =>
      mockNotifications.list({ limit: 20, cursor: pageParam, unreadOnly }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: isSignedIn,
    staleTime: STALE.transactions,
  });
}

export function flattenNotifications(
  pages: { notifications: AppNotification[] }[] | undefined
): AppNotification[] {
  return pages?.flatMap((page) => page.notifications) ?? [];
}

export function useUnreadCount() {
  const { isSignedIn } = useSession();

  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: async () => {
      const count = await mockNotifications.unreadCount();
      await setBadgeCount(count);
      return count;
    },
    enabled: isSignedIn,
    staleTime: STALE.wallets,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
  }, [queryClient]);

  const markRead = useMutation({
    mutationFn: (id: string) => mockNotifications.markRead(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.unreadCount });
      const previous = queryClient.getQueryData<number>(queryKeys.notifications.unreadCount);
      if (typeof previous === 'number' && previous > 0) {
        queryClient.setQueryData(queryKeys.notifications.unreadCount, previous - 1);
      }
      return { previous, id };
    },
    onError: (_error, _id, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKeys.notifications.unreadCount, context.previous);
      }
    },
    onSettled: invalidate,
  });

  const markAllRead = useMutation({
    mutationFn: () => mockNotifications.markAllRead(),
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.notifications.unreadCount, 0);
      void setBadgeCount(0);
    },
    onSettled: invalidate,
  });

  return { markRead, markAllRead };
}
