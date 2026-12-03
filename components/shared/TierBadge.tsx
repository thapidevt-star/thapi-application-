import { memo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { withAlpha } from '@/components/ui/Badge';
import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';
import { useTierStanding } from '@/hooks/useLimits';

export type TierBadgeSurface = 'default' | 'hero';

export interface TierBadgeProps {
  surface?: TierBadgeSurface;
  interactive?: boolean;
  showProgress?: boolean;
  style?: ViewStyle;
}

function TierBadgeImpl({
  surface = 'default',
  interactive = true,
  showProgress = true,
  style,
}: TierBadgeProps) {
  const theme = useTheme();
  const router = useRouter();
  const standing = useTierStanding();

  const onHero = surface === 'hero';
  const atTop = standing.ready && standing.next === null;

  const accent = onHero ? theme.hero.accent : theme.colors.accent;
  const muted = onHero ? theme.hero.textMuted : theme.colors.textMuted;
  const content = atTop ? (onHero ? theme.hero.text : theme.colors.text) : accent;
  const fill = onHero
    ? theme.hero.surfaceAlt
    : withAlpha(atTop ? theme.colors.text : theme.colors.accent, theme.scheme === 'dark' ? 0.14 : 0.1);

  const label = standing.current?.name ?? standing.tier.replace('TIER_', 'Tier ');

  const body = (
    <View
      style={[
        styles.pill,
        { backgroundColor: fill, borderRadius: theme.radius.pill },
        style,
      ]}
    >
      <ShieldCheck size={13} strokeWidth={2} color={content} />
      <AppText variant="caption" style={{ color: content }} numberOfLines={1}>
        {label}
      </AppText>

      {showProgress && standing.total > 1 ? (
        <View style={styles.pips}>
          {standing.ladder.map((entry, index) => (
            <View
              key={entry.tier}
              style={[
                styles.pip,
                {
                  backgroundColor: index <= standing.index ? content : muted,
                  opacity: index <= standing.index ? 1 : 0.35,
                },
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );

  if (!interactive) return body;

  return (
    <Touchable
      onPress={() => router.push('/kyc')}
      pressScale={0.95}
      accessibilityLabel={`Verification level: ${label}. Open verification`}
    >
      {body}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 9,
    height: 24,
  },
  pips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 1,
  },
  pip: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});

export const TierBadge = memo(TierBadgeImpl);
