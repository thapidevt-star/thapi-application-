import { useCallback } from 'react';
import { RefreshControl, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { AlertTriangle, ArrowLeftRight, BellOff, Megaphone, Settings2, Info, type LucideIcon } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SkeletonRow } from '@/components/ui/Skeleton';
import { CircleButton, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import type { AppNotification, NotificationCategory } from '@/types/domain';
import { formatDateTime } from '@/utils/date';
import { styles } from './NotificationsInbox.styles';
import { useNotificationsInbox } from './useNotificationsInbox';

const ICONS: Record<NotificationCategory, LucideIcon> = {
  TRANSACTION: ArrowLeftRight,
  SECURITY: AlertTriangle,
  BROADCAST: Megaphone,
  SYSTEM: Info,
};

function Separator() {
  return <View style={styles.separator} />;
}

export default function NotificationsInboxScreen() {
  const {
    theme,
    router,
    query,
    unread,
    markAllRead,
    rows,
    open,
  } = useNotificationsInbox();

  const renderItem = useCallback(
    ({ item }: { item: AppNotification }) => {
      const Icon = ICONS[item.category] ?? Info;
      const isUnread = item.readAt === null;

      return (
        <Touchable
          onPress={() => open(item)}
          pressScale={0.99}
          accessibilityLabel={`${item.title}. ${item.body}${isUnread ? '. Unread' : ''}`}
          style={[
            styles.row,
            {
              backgroundColor: isUnread ? theme.colors.surface : 'transparent',
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
            },
          ]}
        >
          <View
            style={[
              styles.glyph,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderRadius: theme.radius.sm,
              },
            ]}
          >
            <Icon
              size={18}
              strokeWidth={1.5}
              color={item.category === 'SECURITY' ? theme.colors.danger : theme.colors.text}
            />
          </View>

          <View style={styles.body}>
            <AppText variant={isUnread ? 'bodyMedium' : 'body'} numberOfLines={2}>
              {item.title}
            </AppText>
            <AppText variant="captionLg" tone="muted" numberOfLines={3}>
              {item.body}
            </AppText>
            <AppText variant="caption" tone="muted">
              {formatDateTime(item.createdAt)}
            </AppText>
          </View>

          {isUnread ? (
            <View style={[styles.dot, { backgroundColor: theme.colors.accent }]} />
          ) : null}
        </Touchable>
      );
    },
    [open, theme]
  );

  if (query.isError) {
    return (
      <Screen>
        <ScreenHeader title="Notifications" />
        <View style={styles.stateWrap}>
          <ErrorState
            error={query.error}
            onRetry={() => void query.refetch()}
            title="Could not load your notifications"
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader
        title="Notifications"
        right={
          <CircleButton
            onPress={() => router.push('/settings/notifications')}
            accessibilityLabel="Notification settings and sound"
          >
            <Settings2 size={18} strokeWidth={1.5} color={theme.colors.text} />
          </CircleButton>
        }
      />

      {query.isLoading ? (
        <View style={styles.stateWrap}>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </View>
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={Separator}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching && !query.isFetchingNextPage}
              onRefresh={() => void query.refetch()}
              tintColor={theme.colors.textMuted}
              colors={[theme.colors.accent]}
              progressBackgroundColor={theme.colors.surface}
            />
          }
          ListHeaderComponent={
            (unread.data ?? 0) > 0 ? (
              <Touchable
                onPress={() => markAllRead.mutate()}
                disabled={markAllRead.isPending}
                pressScale={0.98}
                style={styles.markAll}
                accessibilityLabel="Mark everything read"
              >
                <AppText variant="captionLg" tone="accent">
                  Mark all read
                </AppText>
              </Touchable>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              title="Nothing here yet"
              body="Payments, security notices and announcements from Thapi will appear here — even the ones you miss on your lock screen."
              icon={({ color, size }) => <BellOff size={size} strokeWidth={1.5} color={color} />}
            />
          }
        />
      )}
    </Screen>
  );
}
