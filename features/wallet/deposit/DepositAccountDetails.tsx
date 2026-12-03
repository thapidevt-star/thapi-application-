import { View } from 'react-native';
import { Copy, Share2 } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card, Divider } from '@/components/ui/Card';
import { CircleButton } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { styles } from './Deposit.styles';

interface DepositAccountDetailsProps {
  account: { accountNumber: string; bankName: string; accountName: string };
  onCopy: () => void;
  onShare: () => void;
}

export function DepositAccountDetails({ account, onCopy, onShare }: DepositAccountDetailsProps) {
  const theme = useTheme();

  return (
    <View style={styles.accountDetails}>
      <View style={styles.intro}>
        <AppText variant="titleLg" accessibilityRole="header">Add money via bank transfer</AppText>
        <AppText variant="body" tone="muted">Make a transfer to your account details below</AppText>
      </View>

      <Card padding={spacing.lg} radius={theme.radius.lg} style={styles.accountCard}>
        <View style={styles.detailRow}>
          <View style={styles.numberBlock}>
            <AppText variant="captionLg" tone="muted">Account number</AppText>
            <AppText variant="display" numeric selectable style={styles.number}>
              {account.accountNumber}
            </AppText>
          </View>
          <CircleButton onPress={onCopy} accessibilityLabel="Copy number">
            <Copy size={18} strokeWidth={1.6} color={theme.colors.accent} />
          </CircleButton>
        </View>
        <Divider />
        <View style={styles.detailRow}>
          <AppText variant="label" tone="muted">Bank</AppText>
          <AppText variant="bodyMedium" style={styles.detailValue}>{account.bankName}</AppText>
        </View>
        <View style={styles.detailRow}>
          <AppText variant="label" tone="muted">Account name</AppText>
          <AppText variant="bodyMedium" style={styles.detailValue}>{account.accountName}</AppText>
        </View>
      </Card>

      <Button label="Share details" variant="surface" fullWidth onPress={onShare}
        icon={({ color, size }) => <Share2 size={size} strokeWidth={1.5} color={color} />} />
    </View>
  );
}
