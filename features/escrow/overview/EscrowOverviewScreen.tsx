import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';

import { Segmented } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { TAB_BAR_CLEARANCE, Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { TabPageHeader } from '@/components/ui/TabPageHeader';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { MOCK_ACCOUNT_ID } from '@/lib/mock/config';
import { vaultPrincipal } from '@/lib/mock/escrowRecords';
import { useSession } from '@/hooks/useSession';
import { CLOSED_STATUSES, dealHref, disputeDeskHref } from '../escrowPresentation';
import { layout } from '../escrowLayout';
import { useEscrowOrders } from '../useEscrow';
import { EscrowHero } from './EscrowHero';
import { EscrowOrderRow } from './EscrowOrderRow';

const FILTERS = [
  { value: 'active', label: 'Active' },
  { value: 'invites', label: 'Invitations' },
  { value: 'closed', label: 'Closed' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];

export default function EscrowOverviewScreen() {
  const router = useRouter();
  const { atLeastTier, user } = useSession();
  const [filter, setFilter] = useState<Filter>('active');
  const orders = useEscrowOrders();
  const deals = orders.data ?? [];
  const visible = deals.filter(({ status }) => {
    if (filter === 'invites') return status === 'invited';
    if (filter === 'closed') return CLOSED_STATUSES.includes(status);
    return status !== 'invited' && !CLOSED_STATUSES.includes(status);
  });
  const create = () => router.push(atLeastTier('TIER_2') ? '/escrow/new' : '/kyc');

  return (
    <Screen>
      <TabPageHeader title={escrowCopy.brandName} right={user?.id === MOCK_ACCOUNT_ID ? (
        <Button label="Dispute desk" size="sm" variant="surface" onPress={() => router.push(disputeDeskHref)} />
      ) : undefined} />
      <ScrollView
        contentContainerStyle={[layout.content, { paddingBottom: TAB_BAR_CLEARANCE }]}
        showsVerticalScrollIndicator={false}
      >
        <EscrowHero principal={vaultPrincipal(deals)} onCreate={create} onJoin={() => router.push('/escrow/join')} />
        {!atLeastTier('TIER_2') ? (
          <AppText variant="captionLg" tone="muted">Complete verification to create or fund a deal.</AppText>
        ) : null}
        <View style={layout.section}>
          <AppText variant="title">Your deals</AppText>
          <Segmented options={FILTERS} value={filter} onChange={setFilter} accessibilityLabel="Filter deals" />
          {orders.isLoading ? <Skeleton height={104} /> : null}
          {orders.isError ? <ErrorState title="Could not load your deals" error={orders.error} onRetry={() => void orders.refetch()} /> : null}
          {orders.isSuccess && visible.length === 0 ? (
            <EmptyState title="No deals here yet" body="Your deals will appear here as they move through each stage." compact
              icon={({ color, size }) => <ShieldCheck size={size} color={color} strokeWidth={1.5} />} />
          ) : null}
          {visible.map((deal) => (
            <EscrowOrderRow key={deal.id} deal={deal} onPress={() => router.push(dealHref(deal.id))} />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
