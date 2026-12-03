import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Link2, LockKeyhole, Plus } from 'lucide-react-native';

import { withAlpha } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatMinor } from '@/utils/money';

interface EscrowHeroProps {
  principal: number;
  onCreate: () => void;
  onJoin: () => void;
}

export function EscrowHero({ principal, onCreate, onJoin }: EscrowHeroProps) {
  const { hero, radius } = useTheme();
  const supportingText = { color: withAlpha(hero.text, 0.76) };

  return (
    <View style={[styles.shell, { borderRadius: radius.xl, backgroundColor: hero.walletBg }]}>
      <LinearGradient
        colors={['#12584A', '#073E33', hero.walletBg]}
        locations={[0, 0.55, 1]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <View style={styles.heading}>
          <View style={styles.amount}>
            <AppText variant="label" style={supportingText}>{escrowCopy.protectedFunds}</AppText>
            <AppText variant="display" tone="onHero" numeric numberOfLines={1}>
              {formatMinor(principal, 'NGN')}
            </AppText>
          </View>
          <View style={[styles.glyph, { backgroundColor: hero.surfaceAlt, borderColor: hero.border, borderRadius: radius.pill }]}>
            <LockKeyhole size={20} color={hero.accent} strokeWidth={1.6} />
          </View>
        </View>
        <AppText variant="captionLg" style={supportingText}>
          Funds stay protected until the deal is settled.
        </AppText>
        <View style={styles.actions}>
          <Button
            label={escrowCopy.createAction}
            size="sm"
            onPress={onCreate}
            icon={({ color, size }) => <Plus size={size} color={color} />}
            contentColor={hero.onAccent}
            style={[styles.action, { backgroundColor: hero.accent, borderColor: hero.accent }]}
          />
          <Button
            label={escrowCopy.joinAction}
            size="sm"
            variant="ghost"
            accessibilityHint="Opens the invitation code form"
            onPress={onJoin}
            icon={({ color, size }) => <Link2 size={size} color={color} strokeWidth={1.6} />}
            contentColor={hero.text}
            style={[styles.action, { backgroundColor: hero.surfaceAlt, borderColor: hero.border }]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { overflow: 'hidden' },
  content: { padding: 20, gap: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  amount: { flex: 1, gap: 4 },
  glyph: { width: 44, height: 44, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1, minWidth: 0, minHeight: 44, paddingHorizontal: spacing.sm },
});
