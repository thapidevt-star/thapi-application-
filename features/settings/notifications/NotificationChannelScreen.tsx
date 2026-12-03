import { Redirect, useRouter } from 'expo-router';
import { ScrollView } from 'react-native';

import { ErrorState } from '@/components/ui/ErrorState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import type { NotificationChannel } from '@/types/domain';
import { NotificationPreferenceList } from './NotificationPreferenceList';
import { notificationChannels } from './notificationChannels';
import { styles } from './NotificationSettings.styles';
import { useNotificationSettings } from './useNotificationSettings';

export function NotificationChannelScreen({ channel }: { channel: NotificationChannel }) {
  const router = useRouter();
  const { status, preferences, setPreference } = useNotificationSettings();

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;

  return (
    <Screen>
      <ScreenHeader
        title={notificationChannels[channel].title}
        onBack={() => router.canGoBack() ? router.back() : router.replace('/settings/notifications')}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {preferences.isPending ? (
          <Skeleton height={240} />
        ) : preferences.isError ? (
          <ErrorState
            error={preferences.error}
            title="Could not load your preferences"
            onRetry={() => void preferences.refetch()}
            compact
          />
        ) : (
          <NotificationPreferenceList channel={channel} preferences={preferences.data} onChange={setPreference} />
        )}
      </ScrollView>
    </Screen>
  );
}
