import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/hooks/useSession';
import { mockNotifications } from '@/lib/mock/notifications';
import { queryKeys } from '@/lib/query/keys';
import { useToast } from '@/store/ui';
import type { NotificationCategory, NotificationChannel } from '@/types/domain';

export function useNotificationSettings() {
  const { status, user } = useSession();
  const client = useQueryClient();
  const toast = useToast();
  const queryKey = queryKeys.notifications.preferences(user?.id ?? '');

  const preferences = useQuery({
    queryKey,
    queryFn: mockNotifications.preferences,
    enabled: status === 'signedIn',
  });

  function setPreference(category: NotificationCategory, channel: NotificationChannel, enabled: boolean) {
    try {
      const updated = mockNotifications.setPreference(category, channel, enabled);
      client.setQueryData(queryKey, updated);
    } catch {
      toast.show({ tone: 'danger', message: 'Could not save that preference. Try again.' });
    }
  }

  return { status, preferences, setPreference };
}
