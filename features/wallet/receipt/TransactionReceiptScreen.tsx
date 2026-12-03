import { ScrollView, View } from 'react-native';
import { Share2 } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CircleButton, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { ReceiptView } from '@/components/shared/ReceiptView';
import { readReceiptToken } from '@/lib/receiptTokens';
import { styles } from './TransactionReceipt.styles';
import { useReceiptScreen } from './useReceiptScreen';

export default function TransactionReceiptScreen() {
  const {
    theme,
    router,
    shotRef,
    reference,
    receipt,
    share,
    retry,
  } = useReceiptScreen();

  return (
    <Screen>
      <ScreenHeader
        title="Receipt"
        centered
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
        right={
          receipt.transaction ? (
            <CircleButton onPress={() => void share()} accessibilityLabel="Share this receipt">
              <Share2 size={18} strokeWidth={1.5} color={theme.colors.text} />
            </CircleButton>
          ) : null
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {receipt.isLoading ? (
          <View style={styles.skeleton}>
            <Skeleton width={64} height={64} radius={32} />
            <Skeleton width="55%" height={38} />
            <Skeleton width="30%" height={16} />
            <Skeleton height={280} radius={theme.radius.xl} style={styles.skeletonBlock} />
          </View>
        ) : receipt.error && !receipt.transaction ? (
          <ErrorState
            error={receipt.error}
            onRetry={receipt.refetch}
            title="Could not load this receipt"
          />
        ) : !receipt.transaction ? (
          <EmptyState
            title="Not found"
            body={`Nothing here matches ${reference}.`}
            action={{ label: 'See all transactions', onPress: () => router.replace('/wallet/transactions') }}
          />
        ) : (
          <>
            <ReceiptView
              ref={shotRef}
              transaction={receipt.transaction}
              token={readReceiptToken(receipt.transaction.reference)}
            />

            <View style={styles.actions}>
              {receipt.transaction.status === 'FAILED' ? (
                <Button label="Try again" fullWidth size="lg" onPress={retry} />
              ) : null}

              <Button
                label="Done"
                variant={receipt.transaction.status === 'FAILED' ? 'ghost' : 'primary'}
                size="lg"
                fullWidth
                onPress={() => router.replace('/(tabs)')}
              />

              <AppText variant="captionLg" tone="muted" center style={styles.footnote}>
                {receipt.transaction.status === 'PENDING_PROVIDER'
                  ? 'You can leave this screen. The status will update on its own.'
                  : 'Keep the reference — it is what support asks for.'}
              </AppText>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
