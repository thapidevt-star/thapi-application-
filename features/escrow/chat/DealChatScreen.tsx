import { Redirect, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { ErrorState } from '@/components/ui/ErrorState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { useSession } from '@/hooks/useSession';
import { MOCK_ACCOUNT_ID } from '@/lib/mock/config';
import { layout } from '../escrowLayout';
import { disputeDeskHref } from '../escrowPresentation';
import { DealChatSession } from './DealChatSession';
import { useDealChatQuery } from './useDealChat';

export default function DealChatScreen({ specialist = false }: { specialist?: boolean }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, user } = useSession();
  const permitted = !specialist || user?.id === MOCK_ACCOUNT_ID;
  const chat = useDealChatQuery(id ?? '', permitted);

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!permitted) return <Redirect href="/(tabs)/escrow" />;
  if (specialist && chat.data && (!chat.data.row || chat.data.row.stage === 'negotiation')) {
    return <Redirect href={disputeDeskHref} />;
  }

  return (
    <Screen edges={{ bottom: true }}>
      {chat.data ? <DealChatSession key={id} data={chat.data} specialist={specialist} /> : (
        <>
          <ScreenHeader title={specialist ? 'Dispute desk' : 'Deal messages'} />
          <View style={layout.content}>
            {chat.isLoading ? <Skeleton height={128} /> : null}
            {chat.isError ? <ErrorState error={chat.error} title="Could not load messages" onRetry={() => void chat.refetch()} /> : null}
          </View>
        </>
      )}
    </Screen>
  );
}
