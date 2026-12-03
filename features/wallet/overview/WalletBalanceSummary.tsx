import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { Divider } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatMoney } from '@/utils/money';
import { styles } from './WalletOverview.styles';
import type { useWalletOverview } from './useWalletOverview';

type WalletBalanceSummaryProps = Pick<ReturnType<typeof useWalletOverview>, 'theme' | 'wallet'>;

export function WalletBalanceSummary({ theme, wallet }: WalletBalanceSummaryProps) {
  return (
    <>
      <View
        style={[
          styles.balanceCard,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.xl,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {wallet.isLoading ? (
          <View style={styles.balanceSkeleton}>
            <Skeleton width="45%" height={30} />
            <Skeleton width="70%" height={14} />
          </View>
        ) : (
          <>
            <AppText variant="label" tone="muted">
              Available
            </AppText>
            <AppText variant="displayLg" numeric style={styles.available}>
              {formatMoney(wallet.available)}
            </AppText>

            <Divider spacing={18} />

            <View style={styles.columns}>
              <View style={styles.column}>
                <AppText variant="caption" tone="muted" uppercase>
                  Ledger
                </AppText>
                <AppText variant="bodyMedium" numeric>
                  {formatMoney(wallet.ledger)}
                </AppText>
              </View>
              <View style={styles.column}>
                <AppText variant="caption" tone="muted" uppercase>
                  {wallet.hasLocked ? 'Locked' : 'On hold'}
                </AppText>
                <AppText variant="bodyMedium" numeric>
                  {formatMoney(wallet.hasLocked ? wallet.locked : wallet.held)}
                </AppText>
              </View>
              <View style={styles.column}>
                <AppText variant="caption" tone="muted" uppercase>
                  Status
                </AppText>
                <AppText variant="bodyMedium">
                  {wallet.wallet?.status === 'ACTIVE' ? 'Active' : (wallet.wallet?.status ?? '—')}
                </AppText>
              </View>
            </View>
          </>
        )}
      </View>
    </>
  );
}
