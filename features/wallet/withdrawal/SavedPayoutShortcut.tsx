import { View } from 'react-native';
import { ChevronRight, Landmark } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import type { PayoutAccount } from '@/types/domain/accountSetup';

export function SavedPayoutShortcut({ account, onPress }: { account: PayoutAccount; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Card padding={13} radius={theme.radius.lg} onPress={onPress} accessibilityLabel="Use saved account">
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Landmark size={19} color={theme.colors.accent} strokeWidth={1.6} />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="bodyMedium">Use saved account</AppText>
          <AppText variant="captionLg" tone="muted">{account.bankName} · •••• {account.accountNumber.slice(-4)}</AppText>
        </View>
        <ChevronRight size={16} color={theme.colors.textMuted} />
      </View>
    </Card>
  );
}
