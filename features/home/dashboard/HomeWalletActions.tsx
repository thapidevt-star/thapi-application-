import { StyleSheet, View } from 'react-native';
import { CirclePlus, History, Send, ShieldCheck } from 'lucide-react-native';

import { withAlpha } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

interface HomeWalletActionsProps {
  onTopUp: () => void;
  onTransfer: () => void;
  onEscrow: () => void;
  onHistory: () => void;
}

export function HomeWalletActions({ onTopUp, onTransfer, onEscrow, onHistory }: HomeWalletActionsProps) {
  const theme = useTheme();
  const actions = [
    { label: 'Top up', Icon: CirclePlus, onPress: onTopUp, colors: { light: '#096E61', dark: '#59DCC9' } },
    { label: 'Transfer', Icon: Send, onPress: onTransfer, colors: { light: '#286B9D', dark: '#81C9F5' } },
    { label: escrowCopy.tabLabel, Icon: ShieldCheck, onPress: onEscrow, colors: { light: '#694C9A', dark: '#C3A5F1' } },
    { label: 'History', Icon: History, onPress: onHistory, colors: { light: '#4A6170', dark: '#AEC3D0' } },
  ];

  return (
    <Card padding={spacing.md} radius={theme.radius.md} style={styles.tray} accessibilityLabel="Wallet actions">
      {actions.map(({ label, Icon, onPress, colors }) => {
        const color = colors[theme.scheme];
        return (
          <Touchable key={label} onPress={onPress} accessibilityLabel={label} style={styles.action}>
            <View style={[styles.glyph, { backgroundColor: withAlpha(color, theme.scheme === 'dark' ? 0.14 : 0.19) }]}>
              <Icon size={18} strokeWidth={1.7} color={color} />
            </View>
            <AppText variant="captionLg" center>{label}</AppText>
          </Touchable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  tray: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    boxShadow: '0 6px 16px rgba(3, 29, 23, 0.10)',
  },
  action: { flex: 1, minWidth: 0, minHeight: 62, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  glyph: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
