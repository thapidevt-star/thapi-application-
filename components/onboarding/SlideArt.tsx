import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lightbulb, LockKeyhole, Phone, Tv, Wifi } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { WaveTexture } from '@/components/home/WaveTexture';
import { escrowCopy } from '@/constants/escrowCopy';
import { useTheme } from '@/hooks/useTheme';

export interface SlideArtProps {
  width: number;
  height: number;
}

const BillsArt = memo(function BillsArt({ width, height }: SlideArtProps) {
  const theme = useTheme();
  const tile = Math.min(width * 0.34, 132);

  const tiles = [
    { Icon: Phone, label: 'Airtime', active: true },
    { Icon: Wifi, label: 'Data', active: false },
    { Icon: Lightbulb, label: 'Power', active: false },
    { Icon: Tv, label: 'TV', active: false },
  ];

  return (
    <View style={[styles.stage, { width, height }]}>
      <View
        style={[
          styles.tileGrid,
          {
            width: tile * 2 + 16,
            transform: [{ perspective: 900 }, { rotateX: '16deg' }, { rotateZ: '-14deg' }],
          },
        ]}
      >
        {tiles.map(({ Icon, label, active }) => (
          <View
            key={label}
            style={[
              styles.tile,
              {
                width: tile,
                height: tile,
                borderRadius: theme.radius.card,
                backgroundColor: active ? theme.colors.accent : theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Icon
              size={26}
              strokeWidth={1.5}
              color={active ? theme.colors.onAccent : theme.colors.textMuted}
            />
            <AppText
              variant="label"
              style={{ color: active ? theme.colors.onAccent : theme.colors.text }}
            >
              {label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
});

const WalletArt = memo(function WalletArt({ width, height }: SlideArtProps) {
  const theme = useTheme();
  const cardWidth = Math.min(width * 0.78, 300);
  const cardHeight = cardWidth * 0.58;

  return (
    <View style={[styles.stage, { width, height }]}>
      <View
        style={[
          styles.walletBack,
          {
            width: cardWidth * 0.92,
            height: cardHeight,
            borderRadius: theme.radius.card,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <AppText variant="caption" tone="muted" uppercase>
          {escrowCopy.protectedFunds}
        </AppText>
        <AppText variant="title" numeric>
          ₦0.00
        </AppText>
      </View>

      <View
        style={[
          styles.walletFront,
          { width: cardWidth, height: cardHeight, borderRadius: theme.radius.card },
        ]}
      >
        <LinearGradient
          colors={[theme.hero.bg, theme.hero.bgDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={StyleSheet.absoluteFill}>
          <WaveTexture
            width={cardWidth}
            height={cardHeight}
            color={theme.hero.accent}
            radius={theme.radius.card}
          />
        </View>
        <View style={styles.walletFrontBody}>
          <AppText variant="caption" tone="onHeroMuted" uppercase>
            Naira wallet
          </AppText>
          <AppText variant="displayLg" tone="onHero" numeric>
            ₦0.00
          </AppText>
        </View>
      </View>
    </View>
  );
});

const EscrowArt = memo(function EscrowArt({ width, height }: SlideArtProps) {
  const theme = useTheme();
  const size = Math.min(width * 0.64, 250);
  return (
    <View style={[styles.stage, { width, height }]}>
      <View style={[styles.stage, { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.surfaceAlt }]}>
        <View style={[styles.stage, { width: size * 0.63, height: size * 0.63, borderRadius: size / 2, backgroundColor: theme.colors.accent }]}>
          <LockKeyhole size={52} strokeWidth={1.35} color={theme.colors.onAccent} />
        </View>
      </View>
    </View>
  );
});

export const SLIDE_ART = [EscrowArt, WalletArt, BillsArt] as const;

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  tile: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  walletBack: {
    position: 'absolute',
    top: '18%',
    right: '10%',
    padding: 18,
    justifyContent: 'space-between',
    borderWidth: StyleSheet.hairlineWidth,
    transform: [{ rotate: '-8deg' }],
  },
  walletFront: {
    overflow: 'hidden',
    transform: [{ rotate: '4deg' }, { translateY: 24 }],
  },
  walletFrontBody: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-end',
    gap: 4,
  },
});
