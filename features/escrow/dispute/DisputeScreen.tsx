import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { LockKeyhole } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, Divider } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import { formatMinor } from '@/utils/money';
import { layout } from '../escrowLayout';
import { CASE_STAGE, dealChatHref, dealDate } from '../escrowPresentation';
import { useEscrowOrder } from '../useEscrow';
import { DisputeActions } from './DisputeActions';
import { useDispute } from './useDispute';

export default function DisputeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const model = useDispute(id ?? '');
  const row = model.query.data;
  const order = useEscrowOrder(row?.dealId ?? '');
  const principal = order.data?.amount ?? 0;
  if (model.status === 'loading') return null;
  if (model.status === 'signedOut') return <Redirect href="/(auth)/login" />;

  return (
    <Screen>
      <ScreenHeader title="Case details" />
      <ScrollView contentContainerStyle={[layout.content, { paddingBottom: 40 }]} showsVerticalScrollIndicator={false}>
        {model.query.isLoading ? <Skeleton height={170} /> : null}
        {model.query.isError ? <ErrorState title="Could not open the dispute" error={model.query.error}
          onRetry={() => void model.query.refetch()} /> : null}
        {row ? (
          <>
            <Card>
              <View style={layout.section}>
                <View style={layout.spread}>
                  <AppText variant="label" tone="muted">{row.reference}</AppText>
                  <Badge label={CASE_STAGE[row.stage]} dot />
                </View>
                <AppText variant="titleLg">{row.reason}</AppText>
                {order.data ? <AppText variant="body" tone="muted">{order.data.title}</AppText> : null}
                <Divider />
                {row.stage !== 'resolved' ? (
                  <View style={layout.row}>
                    <LockKeyhole size={15} color={theme.colors.accent} strokeWidth={1.6} />
                    <AppText variant="label">Funds remain on hold</AppText>
                  </View>
                ) : null}
                <AppText variant="captionLg" tone="muted">
                  {row.stage === 'resolved' ? 'Opened ' + dealDate(row.openedAt) : 'Next deadline ' + dealDate(row.deadline)}
                </AppText>
              </View>
            </Card>

            {row.outcome && (row.stage === 'decision' || row.stage === 'resolved') ? (
              <Card padding={16}>
                <View style={layout.section}>
                  <AppText variant="title">{row.stage === 'resolved' ? 'Final settlement' : 'Settlement breakdown'}</AppText>
                  <View style={layout.spread}>
                    <AppText variant="captionLg" tone="muted">Principal to seller</AppText>
                    <AppText variant="bodyMedium" numeric>{formatMinor(row.outcome === 'release' ? principal : row.outcome === 'split' ? Math.floor(principal / 2) : 0, 'NGN')}</AppText>
                  </View>
                  <View style={layout.spread}>
                    <AppText variant="captionLg" tone="muted">Principal to buyer</AppText>
                    <AppText variant="bodyMedium" numeric>{formatMinor(row.outcome === 'refund' ? principal : row.outcome === 'split' ? Math.ceil(principal / 2) : 0, 'NGN')}</AppText>
                  </View>
                </View>
              </Card>
            ) : null}

            <DisputeActions row={row} model={model} />

            <Button label="Open conversation" variant="surface" onPress={() => router.navigate(dealChatHref(row.dealId))} />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
