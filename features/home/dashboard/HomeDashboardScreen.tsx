import { RefreshControl, ScrollView, View, useWindowDimensions } from "react-native";
import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ErrorState } from "@/components/ui/ErrorState";
import { Screen, TAB_BAR_CLEARANCE } from "@/components/ui/Screen";
import { DASHBOARD_COLUMNS_WIDTH } from "@/components/ui/layout/screenMetrics";
import { BalanceCard } from "@/components/home/BalanceCard";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeTransactions } from "@/components/home/HomeTransactions";
import { dealHref } from "@/features/escrow/escrowPresentation";
import { receiptHref } from "@/utils/receipt";
import { HomeBannerCarousel } from "../banners/HomeBannerCarousel";
import { HomeDealProgressCard } from "./HomeDealProgressCard";
import { HomeHero, homeHeroBackground } from "./HomeHero";
import { HomeVirtualAccount } from "./HomeVirtualAccount";
import { HomeWalletActions } from "./HomeWalletActions";
import { styles } from "./HomeDashboard.styles";
import { useHomeDashboard } from "./useHomeDashboard";

export default function HomeDashboardScreen() {
  const {
    theme,
    router,
    user,
    walletQuery,
    transactionsQuery,
    currentDeal,
    readyAccount,
    copyNumber,
    unreadCount,
    refreshing,
    onRefresh,
  } = useHomeDashboard();
  const focused = useIsFocused();
  const { top, left, right, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const hasWideLayout = width - left - right >= DASHBOARD_COLUMNS_WIDTH;
  const showWideStack = hasWideLayout && width <= height;
  const showColumns = hasWideLayout && !showWideStack;
  const openAddMoney = () => router.push("/wallet/deposit");
  const openHistory = () => router.push("/(tabs)/activity");

  return (
    <Screen edges={{ top: false }} maxContentWidth={null}>
      {focused ? <StatusBar style="light" /> : null}
      <View style={{ height: top, backgroundColor: homeHeroBackground }} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.hero.text}
            colors={[theme.colors.accent]}
            progressBackgroundColor={theme.colors.surface}
          />
        }
      >
        <HomeHero
          user={user}
          unreadCount={unreadCount}
          onProfile={() => router.push("/settings/profile")}
          onSearch={openHistory}
          onNotifications={() => router.push("/notifications")}
        >
          {walletQuery.isError ? (
            <ErrorState
              error={walletQuery.error}
              onRetry={() => void walletQuery.refetch()}
              title="Could not load your balance"
              style={styles.heroError}
            />
          ) : (
            <BalanceCard
              available={walletQuery.available}
              held={walletQuery.held}
              locked={walletQuery.locked}
              loading={walletQuery.isLoading}
              tone="hero"
              supportingContent={
                readyAccount ? (
                  <HomeVirtualAccount
                    lastFour={readyAccount.accountNumber.slice(-4)}
                    onCopy={() => void copyNumber()}
                  />
                ) : null
              }
            />
          )}
        </HomeHero>

        <View style={[styles.content, { paddingBottom: TAB_BAR_CLEARANCE + 24 + bottom, backgroundColor: theme.colors.bg }]}>
          <View style={styles.walletActions}>
            <HomeWalletActions
              onTopUp={openAddMoney}
              onTransfer={() => router.push("/wallet/withdraw")}
              onEscrow={() => router.push("/(tabs)/escrow")}
              onHistory={openHistory}
            />
          </View>
          <View style={[styles.columns, showColumns && styles.wideColumns]}>
            <View style={showColumns && styles.column}>
              {currentDeal ? (
                <View style={styles.dealProgress}>
                  <HomeDealProgressCard
                    title={currentDeal.title}
                    onPress={() => router.push(dealHref(currentDeal.id))}
                  />
                </View>
              ) : null}
              <View style={[styles.services, showColumns && !currentDeal && styles.columnStart]}>
                <HomeServices singleRow={showWideStack} />
              </View>
              <View style={styles.banners}>
                <HomeBannerCarousel />
              </View>
            </View>
            <View style={[
              styles.transactions,
              showWideStack && styles.stackedTransactions,
              showColumns && styles.wideTransactions,
            ]}>
              <HomeTransactions
                transactions={transactionsQuery.data ?? []}
                loading={transactionsQuery.isLoading}
                error={transactionsQuery.error}
                onRetry={() => void transactionsQuery.refetch()}
                onAddFunds={openAddMoney}
                onViewAll={openHistory}
                onOpen={(entry) => router.push(receiptHref(entry))}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
