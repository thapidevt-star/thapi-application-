import { WalletLimitLadder } from './WalletLimitLadder';
import { ScrollView, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Badge, withAlpha } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/ErrorState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { LimitRing } from '@/components/shared/LimitRing';
import { TierLimits } from '@/components/shared/TierLimits';
import { formatMinor } from '@/utils/money';
import { styles } from './WalletLimits.styles';
import { useWalletLimits } from './useWalletLimits';

export default function WalletLimitsScreen() {
  const {
    theme,
    router,
    limits,
    standing,
    data,
    renderCap,
  } = useWalletLimits();

  return (
    <Screen>
      <ScreenHeader title="Limits" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {limits.isLoading ? (
          <View style={styles.skeleton}>
            <View style={styles.rings}>
              <Skeleton width={116} height={116} radius={58} />
              <Skeleton width={116} height={116} radius={58} />
            </View>
            <Skeleton height={220} radius={theme.radius.xl} />
          </View>
        ) : limits.isError ? (
          <ErrorState
            error={limits.error}
            onRetry={() => void limits.refetch()}
            title="Could not load your limits"
          />
        ) : data ? (
          <>
            <View style={styles.tierHeader}>
              <AppText variant="label" tone="muted">
                Your level
              </AppText>
              <Badge
                label={standing.current?.name ?? data.tier.replace('TIER_', 'Tier ')}
                tone="accent"
              />
            </View>

            <View style={styles.rings}>
              <LimitRing
                label="Withdrawn today"
                spent={data.dailySpent}
                remaining={data.dailyRemaining}
              />
              <LimitRing
                label="Withdrawn this month"
                spent={data.monthlySpent}
                remaining={data.monthlyRemaining}
              />
            </View>

            <AppText variant="captionLg" tone="muted" center style={styles.resetNote}>
              These two count transfers out to a bank account only. Airtime, data, cable,
              electricity and card funding are not counted against them — you can spend your
              balance freely. The windows reset at midnight Lagos time, not at midnight
              where you are.
            </AppText>

            {data.lockedBalance > 0 ? (
              <View
                style={[
                  styles.locked,
                  {
                    backgroundColor: withAlpha(
                      theme.colors.warning,
                      theme.scheme === 'dark' ? 0.12 : 0.1
                    ),
                    borderRadius: theme.radius.xl,
                    borderColor: withAlpha(theme.colors.warning, 0.3),
                  },
                ]}
              >
                <View style={styles.lockedHead}>
                  <Lock size={17} strokeWidth={1.6} color={theme.colors.warning} />
                  <AppText variant="title" numeric>
                    {formatMinor(data.lockedBalance, 'NGN')} locked
                  </AppText>
                </View>
                <AppText variant="body" tone="muted" style={styles.lockedBody}>
                  This is your money. It went in above your wallet ceiling, so it is being
                  held rather than turned away
                  {standing.next ? ` — ${standing.next.name} verification releases it` : ''}
                  . If the next ceiling still does not cover it, whatever fits is released
                  and the rest keeps waiting.
                </AppText>
                <View style={styles.lockedFigures}>
                  <View style={styles.lockedFigure}>
                    <AppText variant="caption" tone="muted" uppercase>
                      Spendable
                    </AppText>
                    <AppText variant="bodyMedium" numeric>
                      {formatMinor(data.spendableBalance, 'NGN')}
                    </AppText>
                  </View>
                  <View style={styles.lockedFigure}>
                    <AppText variant="caption" tone="muted" uppercase>
                      Total balance
                    </AppText>
                    <AppText variant="bodyMedium" numeric>
                      {formatMinor(data.balance, 'NGN')}
                    </AppText>
                  </View>
                </View>
              </View>
            ) : null}

            <View style={styles.sectionHead}>
              <AppText variant="title">Your ceilings</AppText>
              {data.limits.overridden ? (
                <Badge label="Set for you" tone="neutral" />
              ) : null}
            </View>

            <TierLimits limits={data.limits} variant="rows" style={styles.table} />

            {data.limits.maxBalance !== null ? (
              <View style={styles.balanceNote}>
                <AppText variant="captionLg" tone="muted">
                  Wallet ceiling
                </AppText>
                <AppText variant="captionLg" numeric>
                  {data.balanceRemaining === null
                    ? 'No limit'
                    : `${renderCap(data.balanceRemaining)} of room left`}
                </AppText>
              </View>
            ) : null}

            <WalletLimitLadder
              data={data}
              renderCap={renderCap}
              router={router}
              standing={standing}
              theme={theme}
            />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
