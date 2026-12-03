import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { ErrorState } from '@/components/ui/ErrorState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { radius, spacing } from '@/constants/theme';
import { useSession } from '@/hooks/useSession';
import { layout } from '../escrowLayout';
import { DealMessagesButton } from '../chat/DealMessagesButton';
import { ReportIssueSheet } from '../dispute/ReportIssueSheet';
import { DeliverySheet } from './DeliverySheet';
import { OrderActions } from './OrderActions';
import { OrderConfirmations } from './OrderConfirmations';
import { OrderHistory } from './OrderHistory';
import { OrderSummary } from './OrderSummary';
import { useDealDetail } from './useDealDetail';

export default function EscrowDetailScreen() {
  const model = useDealDetail();
  const { status, atLeastTier } = useSession();
  const deal = model.order.data;
  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;

  return (
    <Screen edges={{ bottom: true }} maxContentWidth={560}>
      <ScreenHeader title="Deal details" right={deal ? <DealMessagesButton dealId={deal.id} /> : undefined} />
      <ScrollView contentContainerStyle={[layout.content, styles.content]} showsVerticalScrollIndicator={false}>
        {model.order.isLoading ? <Skeleton height={196} radius={radius.lg} /> : null}
        {model.order.isError ? <ErrorState error={model.order.error} title="Could not open this deal" onRetry={() => void model.order.refetch()} /> : null}
        {deal ? (
          <>
            <OrderSummary deal={deal} />
            <OrderActions deal={deal} model={model} verified={atLeastTier('TIER_2')} />
            <OrderHistory deal={deal} />
          </>
        ) : null}
      </ScrollView>
      {deal ? (
        <>
          <OrderConfirmations deal={deal} model={model} />
          <DeliverySheet open={model.prompt === 'deliver'} busy={model.action.isPending}
            onClose={() => model.setPrompt(null)} onSubmit={(note, file) => model.action.mutate({ type: 'deliver', note, file })} />
          <ReportIssueSheet open={model.prompt === 'report'} dealId={deal.id} onClose={() => model.setPrompt(null)} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing['3xl'] },
});
