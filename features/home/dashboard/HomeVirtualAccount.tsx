import { StyleSheet } from 'react-native';
import { Copy } from 'lucide-react-native';

import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { heroPalette } from '@/constants/theme';

export function HomeVirtualAccount({ lastFour, onCopy }: { lastFour: string; onCopy: () => void }) {
  return (
    <Touchable
      onPress={onCopy}
      accessibilityLabel={`Copy virtual account number ending in ${lastFour}`}
      hitSlop={5}
      pressScale={0.97}
      style={styles.account}
    >
      <AppText variant="captionLg" style={styles.label}>Account</AppText>
      <AppText variant="label" tone="onHero" numeric>•••• {lastFour}</AppText>
      <Copy size={14} strokeWidth={1.7} color="#B9EEE1" />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  account: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    minHeight: 34,
    marginTop: 9,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 24,
    borderColor: 'rgba(242, 247, 245, 0.19)',
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(4, 27, 26, 0.24)',
  },
  label: { color: heroPalette.balanceLabel },
});
