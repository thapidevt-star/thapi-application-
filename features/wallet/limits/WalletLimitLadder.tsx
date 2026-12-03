import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Card';
import { TierLimits } from '@/components/shared/TierLimits';
import { styles } from './WalletLimits.styles';
import type { useWalletLimits } from './useWalletLimits';

type WalletLimitLadderProps = Pick<ReturnType<typeof useWalletLimits>, 'theme' | 'router' | 'standing' | 'renderCap'> & {
  data: NonNullable<ReturnType<typeof useWalletLimits>['data']>;
};

export function WalletLimitLadder({ data, renderCap, router, standing, theme }: WalletLimitLadderProps) {
  return (
    <>
      {standing.ladder.length > 0 ? (
        <View style={styles.ladder}>
          <AppText variant="title">Every level</AppText>
          <AppText variant="body" tone="muted" style={styles.ladderBody}>
            What each level allows. Yours is marked.
          </AppText>

          {standing.ladder.map((entry, index) => {
            const current = entry.tier === data.tier;
            const previous = index > 0 ? standing.ladder[index - 1].limits : null;

            return (
              <View
                key={entry.tier}
                style={[
                  styles.rung,
                  {
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.radius.xl,
                    borderColor: current ? theme.colors.accent : theme.colors.border,
                  },
                ]}
              >
                <View style={styles.rungHead}>
                  <AppText variant="bodyMedium">{entry.name}</AppText>
                  {current ? <Badge label="You" tone="accent" /> : null}
                </View>

                {entry.requirements.length > 0 ? (
                  <AppText variant="caption" tone="muted" style={styles.rungNeeds}>
                    Needs {entry.requirements.join(', ').toLowerCase()}
                  </AppText>
                ) : null}

                <Divider spacing={12} />

                <TierLimits limits={entry.limits} compareTo={previous} />
              </View>
            );
          })}
        </View>
      ) : null}

      {standing.next ? (
        <View
          style={[
            styles.upgrade,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.xl,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppText variant="title">Move up to {standing.next.name}</AppText>
          <AppText variant="body" tone="muted" style={styles.upgradeBody}>
            {standing.next.limits.maxBalance === null
              ? 'It takes every ceiling off — what you hold and what you withdraw.'
              : `It lifts your wallet ceiling to ${renderCap(standing.next.limits.maxBalance)}${
                  data.lockedBalance > 0 ? ', and releases what is locked' : ''
                }.`}
          </AppText>
          <Button
            label="Verify"
            size="sm"
            onPress={() => router.push('/kyc')}
            style={styles.upgradeAction}
          />
        </View>
      ) : null}
    </>
  );
}
