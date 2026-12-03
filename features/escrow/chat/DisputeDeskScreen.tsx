import { Redirect, useRouter } from 'expo-router';
import { ChevronRight, ShieldCheck } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { layout } from '../escrowLayout';
import { CASE_STAGE, deskChatHref } from '../escrowPresentation';
import { useDisputeDesk } from './useDealChat';

export default function DisputeDeskScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { cases, isGuest, status } = useDisputeDesk();

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!isGuest) return <Redirect href="/(tabs)/escrow" />;

  return (
    <Screen edges={{ bottom: true }}>
      <ScreenHeader title="Dispute desk" eyebrow="Thapi admin" />
      <ScrollView contentContainerStyle={[layout.content, styles.content]}>
        {cases.isLoading ? <Skeleton height={106} /> : null}
        {cases.isError ? <ErrorState title="Could not load disputes" error={cases.error} onRetry={() => void cases.refetch()} /> : null}
        {cases.isSuccess && !cases.data.length ? (
          <EmptyState title="No escalated disputes" body="Cases appear when a buyer or seller requests Thapi’s help."
            icon={({ color, size }) => <ShieldCheck size={size} color={color} strokeWidth={1.6} />} style={styles.empty} />
        ) : null}
        {cases.data?.map(({ row, deal }) => (
          <Card key={row.id} padding={spacing.lg} radius={theme.radius.lg} style={styles.row}
            accessibilityLabel={`${deal.title}, ${CASE_STAGE[row.stage]}`} onPress={() => router.push(deskChatHref(deal.id))}>
            <View style={styles.copy}>
              <AppText variant="captionLg" tone="muted">{row.reference}</AppText>
              <AppText variant="titleXs" numberOfLines={2}>{deal.title}</AppText>
              <AppText variant="captionLg" tone="muted">{row.reason}</AppText>
              <Badge label={CASE_STAGE[row.stage]} style={styles.badge} />
            </View>
            <ChevronRight size={19} color={theme.colors.textMuted} strokeWidth={1.6} />
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 620, alignSelf: 'center' },
  empty: { marginHorizontal: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  copy: { flex: 1, gap: spacing.xs },
  badge: { alignSelf: 'flex-start', marginTop: spacing.xs },
});
