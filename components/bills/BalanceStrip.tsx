import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Wallet } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import { useWallet } from '@/hooks/useMoney';
import { formatMinor } from '@/utils/money';

function BalanceStripImpl() {
  const theme = useTheme();
  const router = useRouter();
  const wallet = useWallet('NGN');

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg },
      ]}
    >
      <View
        style={[
          styles.glyph,
          { backgroundColor: withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.16 : 0.12) },
        ]}
      >
        <Wallet size={16} strokeWidth={1.7} color={theme.colors.accent} />
      </View>

      <View style={styles.body}>
        <AppText variant="caption" tone="muted">
          Wallet balance
        </AppText>
        <AppText variant="bodyMedium" numeric>
          {formatMinor(wallet.available.amount, wallet.available.currency)}
        </AppText>
      </View>

      <Touchable
        onPress={() => router.push('/wallet/deposit')}
        haptic="light"
        pressScale={0.95}
        accessibilityRole="button"
        accessibilityLabel="Top up wallet"
        style={[
          styles.action,
          {
            backgroundColor: withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.16 : 0.12),
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <Plus size={13} strokeWidth={2.4} color={theme.colors.accent} />
        <AppText variant="label" tone="accent">
          Top up
        </AppText>
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  glyph: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 1,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
});

export const BalanceStrip = memo(BalanceStripImpl);
