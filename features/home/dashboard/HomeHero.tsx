import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, Search } from 'lucide-react-native';

import { Avatar } from '@/components/ui/Avatar';
import { withAlpha } from '@/components/ui/Badge';
import { Touchable } from '@/components/ui/Pressable';
import { GUTTER } from '@/components/ui/Screen';
import { DASHBOARD_MAX_WIDTH } from '@/components/ui/layout/screenMetrics';
import { AppText } from '@/components/ui/Text';
import { heroPalette, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Profile } from '@/types/domain';
import { lagosGreeting } from '@/utils/date';

export const homeHeroBackground = heroPalette.walletBg;
const heroGradient = [homeHeroBackground, '#063B31', '#0D4F42'] as const;
const topFade = [homeHeroBackground, withAlpha(homeHeroBackground, 0)] as const;

interface HomeHeroProps {
  user: Profile | null;
  unreadCount: number;
  onProfile: () => void;
  onSearch: () => void;
  onNotifications: () => void;
  children: ReactNode;
}

export function HomeHero({ user, unreadCount, onProfile, onSearch, onNotifications, children }: HomeHeroProps) {
  const theme = useTheme();
  const verified = user?.kycTier === 'TIER_2' || user?.kycTier === 'TIER_3';

  return (
    <View style={styles.hero}>
      <LinearGradient
        colors={heroGradient}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={topFade}
        locations={[0, 0.55]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.heroContent, styles.header]}>
        <Touchable onPress={onProfile} pressScale={0.94} accessibilityLabel="Your profile">
          <Avatar size={42} firstName={user?.firstName} lastName={user?.lastName} style={styles.avatar} />
        </Touchable>

        <View style={styles.greeting}>
          <AppText variant="captionLg" style={styles.muted}>{lagosGreeting()}!</AppText>
          <View style={styles.nameRow}>
            <AppText variant="title" tone="onHero" numberOfLines={1} style={styles.name}>
              {user?.firstName ?? 'there'}
            </AppText>
            {verified ? <AppText variant="caption" style={styles.verified}>Verified</AppText> : null}
          </View>
        </View>

        <Touchable onPress={onSearch} accessibilityLabel="Search your transactions" style={styles.headerAction}>
          <Search size={17} strokeWidth={1.6} color={theme.hero.text} />
        </Touchable>
        <Touchable onPress={onNotifications} style={styles.headerAction}
          accessibilityLabel={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}>
          <Bell size={17} strokeWidth={1.6} color={theme.hero.text} />
          {unreadCount > 0 ? <View style={[styles.unreadDot, { backgroundColor: theme.hero.accent }]} /> : null}
        </Touchable>
      </View>

      <View style={[styles.heroContent, styles.balance]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: homeHeroBackground,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
    overflow: 'hidden',
    paddingHorizontal: GUTTER,
    paddingTop: 10,
    paddingBottom: 41,
  },
  heroContent: { width: '100%', maxWidth: DASHBOARD_MAX_WIDTH - 2 * GUTTER, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { backgroundColor: '#E0F1EB' },
  greeting: { flex: 1, minWidth: 0, marginLeft: 2 },
  muted: { color: '#C4DDD6' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1 },
  verified: {
    color: '#C5F5E5',
    backgroundColor: 'rgba(166, 245, 222, 0.14)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 14,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(242, 247, 245, 0.09)',
    borderColor: 'rgba(242, 247, 245, 0.17)',
    borderWidth: StyleSheet.hairlineWidth,
  },
  unreadDot: { position: 'absolute', width: 6, height: 6, borderRadius: 3, top: 8, right: 8 },
  balance: { marginTop: 13 },
});
