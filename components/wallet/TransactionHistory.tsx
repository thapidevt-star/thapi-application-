import { useCallback, useMemo, useState } from 'react';
import { Platform, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { FlashList, type ViewToken } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppText } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SkeletonRow } from '@/components/ui/Skeleton';
import { TAB_BAR_CLEARANCE } from '@/components/ui/Screen';
import { TransactionHistoryItem } from '@/components/shared/TransactionHistoryItem';
import type { TransactionRowVariant } from '@/components/shared/TransactionRow';
import { transactionRows, type TransactionHistoryRow as Row } from '@/components/shared/transactionRows';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { flattenTransactions, useTransactionHistory } from '@/hooks/useTransactions';
import type { TransactionQuery } from '@/types/domain';
import { formatDayGroup } from '@/utils/date';
import { receiptHref } from '@/utils/receipt';
import { styles } from './TransactionHistory.styles';

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 10 };

export interface TransactionHistoryProps {
  filters?: Omit<TransactionQuery, 'cursor'>;
  search?: string;
  header?: React.ReactElement | ((totalCount: number | undefined) => React.ReactElement);
  rowVariant?: TransactionRowVariant;
  bottomInset?: number;
  emptyTitle?: string;
  emptyBody?: string;
  emptyAction?: { label: string; onPress: () => void };
}

export function TransactionHistory({
  filters = {},
  search = '',
  header,
  rowVariant = 'flat',
  bottomInset = TAB_BAR_CLEARANCE,
  emptyTitle,
  emptyBody,
  emptyAction,
}: TransactionHistoryProps) {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const term = search.trim();
  const query = useTransactionHistory(term ? { ...filters, search: term } : filters);
  const grouped = rowVariant === 'history';
  const listHeader = typeof header === 'function' ? header(query.data?.pages[0]?.totalCount) : header;
  const [floatingLabel, setFloatingLabel] = useState<string | null>(null);
  const [showFloatingLabel, setShowFloatingLabel] = useState(false);
  const rows = useMemo(
    () => transactionRows(flattenTransactions(query.data?.pages), { grouped }),
    [grouped, query.data?.pages]
  );

  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken<Row>[] }) => {
    const row = viewableItems[0]?.item;
    setFloatingLabel(row?.kind === 'transaction' ? formatDayGroup(row.transaction.createdAt) : null);
  }, []);

  const onScroll = useCallback(({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    setShowFloatingLabel(nativeEvent.contentOffset.y > spacing['3xl']);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Row }) => (
      <View style={grouped ? undefined : styles.rowWrap}>
        <TransactionHistoryItem row={item} variant={rowVariant} onPress={(entry) => router.push(receiptHref(entry))} />
      </View>
    ),
    [grouped, router, rowVariant]
  );

  if (query.isLoading) {
    return (
      <View style={styles.skeleton}>
        {listHeader}
        <View style={styles.rowWrap}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <SkeletonRow key={index} flat />
          ))}
        </View>
      </View>
    );
  }

  if (query.isError) {
    return (
      <View>
        {listHeader}
        <ErrorState
          error={query.error}
          onRetry={() => void query.refetch()}
          title="Could not load your transactions"
          style={grouped ? styles.groupedState : undefined}
        />
      </View>
    );
  }

  if (rows.length === 0) {
    const searching = term.length > 0;
    return (
      <View>
        {listHeader}
        <EmptyState
          title={emptyTitle ?? (searching ? 'Nothing matches that' : 'No transactions yet')}
          body={emptyBody ?? (searching ? 'Try a reference, a service or a phone number.' : 'Buy airtime to get started — it takes about fifteen seconds.')}
          action={searching ? undefined : emptyAction}
          compact={grouped}
          style={grouped ? styles.groupedState : undefined}
        />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <FlashList
        data={rows}
        keyExtractor={(item) => item.key}
        getItemType={(item) => item.kind}
        renderItem={renderItem}
        onViewableItemsChanged={grouped ? undefined : onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY_CONFIG}
        onScroll={grouped ? undefined : onScroll}
        scrollEventThrottle={64}
        ListHeaderComponent={listHeader}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
        }}
        onEndReachedThreshold={0.6}
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <View style={styles.rowWrap}>
              <SkeletonRow flat />
            </View>
          ) : null
        }
        contentContainerStyle={{ paddingBottom: bottomInset + insets.bottom }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      />

      {showFloatingLabel && floatingLabel ? (
        <View
          pointerEvents="none"
          style={[
            styles.floating,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill },
          ]}
        >
          <AppText variant="caption" tone="muted" uppercase>{floatingLabel}</AppText>
        </View>
      ) : null}
    </View>
  );
}
