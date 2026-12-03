import { memo, useCallback } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { haptics } from '@/lib/haptics';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import {
  ShieldCheck,
  Home,
  LayoutGrid,
  User,
  List,
  type LucideIcon,
} from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { escrowCopy } from '@/constants/escrowCopy';
import { useTheme } from '@/hooks/useTheme';
import { spring } from '@/constants/motion';

const ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  index: { icon: Home, label: 'Home' },
  escrow: { icon: ShieldCheck, label: escrowCopy.tabLabel },
  pay: { icon: LayoutGrid, label: 'Pay' },
  activity: { icon: List, label: 'History' },
  profile: { icon: User, label: 'Profile' },
};

export const TAB_BAR_HEIGHT = 64;
export const TAB_BAR_BOTTOM_GAP = 12;
const TAB_BAR_MAX_WIDTH = 520;
const LABEL_MIN_WIDTH = 300;

function FloatingTabBarImpl({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const safeWidth = width - insets.left - insets.right;
  const gutter = safeWidth < 360 ? 8 : 20;
  const showLabel = safeWidth - 2 * gutter >= LABEL_MIN_WIDTH;

  const onPress = useCallback(
    (routeKey: string, focused: boolean) => {
      const event = emitter.emit({
        type: 'tabPress',
        target: routeKey,
        canPreventDefault: true,
      });

      if (focused || event.defaultPrevented) return;
      haptics.light();
      navigateToTab(routeKey);
    },
    [emitter, navigateToTab]
  );

  return (
    <View
      style={[
        styles.host,
        { bottom: insets.bottom + TAB_BAR_BOTTOM_GAP, left: insets.left + gutter, right: insets.right + gutter },
      ]}
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.capsule,
          {
            height: TAB_BAR_HEIGHT,
            borderRadius: TAB_BAR_HEIGHT / 2,
            borderColor: theme.colors.tabBarBorder,
          },
        ]}
      >
        {Platform.OS === 'web' ? null : (
          <BlurView
            intensity={40}
            tint={theme.scheme === 'dark' ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        )}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.tabBar }]} />

        <View style={styles.items} accessibilityRole="tablist">
          {state.routes.map((route, index) => {
            const meta = ICONS[route.name];
            if (!meta) return null;

            const focused = state.index === index;
            const expanded = focused && showLabel;
            const Icon = meta.icon;
            const content = focused ? theme.colors.onAccent : theme.colors.textMuted;

            return (
              <Touchable
                key={route.key}
                onPress={() => onPress(route.key, focused)}
                haptic="none"
                pressScale={0.94}
                accessibilityRole="tab"
                aria-selected={focused}
                accessibilityLabel={meta.label}
                style={styles.itemHit}
              >
                <Animated.View
                  layout={
                    reduceMotion
                      ? undefined
                      : LinearTransition.springify()
                          .damping(spring.snappy.damping)
                          .stiffness(spring.snappy.stiffness)
                  }
                  style={[
                    styles.item,
                    {
                      backgroundColor: focused ? theme.colors.accent : theme.colors.surfaceAlt,
                      borderRadius: 999,
                      paddingHorizontal: expanded ? 16 : 0,
                      width: expanded ? undefined : 44,
                    },
                  ]}
                >
                  <Icon size={20} strokeWidth={1.5} color={content} />
                  {expanded ? (
                    <AppText variant="label" style={{ color: content }} numberOfLines={1}>
                      {meta.label}
                    </AppText>
                  ) : null}
                </Animated.View>
              </Touchable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
  },
  capsule: {
    width: '100%',
    maxWidth: TAB_BAR_MAX_WIDTH,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  items: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  itemHit: {
    paddingVertical: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
  },
});

export const FloatingTabBar = memo(FloatingTabBarImpl);
