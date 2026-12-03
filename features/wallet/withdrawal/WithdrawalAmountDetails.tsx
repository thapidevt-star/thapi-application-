import { useRouter } from 'expo-router';

import { ErrorState } from '@/components/ui/ErrorState';
import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { formatMinor } from '@/utils/money';

import type { useWithdrawalQuote } from './useWithdrawalQuote';
import { styles } from './withdrawal.styles';

export function WithdrawalAmountDetails({ pricing }: { pricing: ReturnType<typeof useWithdrawalQuote> }) {
  const router = useRouter();
  const { quoteError, requote, wallet } = pricing;

  return (
    <>
      {wallet.hasLocked ? (
        <Touchable
          onPress={() => router.push('/kyc')}
          pressScale={0.98}
          accessibilityLabel={`${formatMinor(wallet.locked.amount, 'NGN')} of your balance is locked. Open verification`}
          style={styles.lockedHint}
        >
          <AppText variant="captionLg" tone="muted">
            {formatMinor(wallet.locked.amount, 'NGN')} of your balance is locked.{' '}
          </AppText>
          <AppText variant="captionLg" tone="accent">
            Verify to unlock
          </AppText>
        </Touchable>
      ) : null}

      {quoteError ? (
        <ErrorState
          error={quoteError}
          onRetry={requote}
          title="Could not price that transfer"
          compact
        />
      ) : null}
    </>
  );
}
