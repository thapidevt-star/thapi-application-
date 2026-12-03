import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowUpRight } from 'lucide-react-native';

import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import type { HomeBannerContent } from './homeBannerContent';

export const HOME_BANNER_HEIGHT = 116;

interface HomeBannerSlideProps {
  banner: HomeBannerContent;
  onPress: () => void;
}

export function HomeBannerSlide({ banner, onPress }: HomeBannerSlideProps) {
  const theme = useTheme();
  const bodyColor = theme.scheme === 'dark' ? '#B5C9C0' : '#3D5951';
  const actionColor = theme.scheme === 'dark' ? '#91E4CF' : '#075B50';

  return (
    <Touchable
      onPress={onPress}
      pressScale={0.99}
      accessibilityLabel={banner.action}
      accessibilityHint={banner.title + '. ' + banner.description}
      style={[styles.banner, { borderRadius: theme.radius.card, borderColor: theme.colors.border }]}
    >
      <LinearGradient
        colors={banner.background[theme.scheme]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.copy}>
        <AppText variant="titleXs">{banner.title}</AppText>
        <AppText variant="caption" style={{ color: bodyColor }}>{banner.description}</AppText>
        <View style={styles.action}>
          <AppText variant="caption" style={{ color: actionColor }}>{banner.action}</AppText>
          <ArrowUpRight size={13} strokeWidth={1.8} color={actionColor} />
        </View>
      </View>
      <View pointerEvents="none" style={styles.artwork}>
        <Image source={banner.illustration} contentFit="contain" style={styles.image} accessible={false} />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flex: 1,
    minHeight: HOME_BANNER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 9,
    gap: 5,
    borderWidth: StyleSheet.hairlineWidth,
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  artwork: { width: '32%', maxWidth: 96, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
});
