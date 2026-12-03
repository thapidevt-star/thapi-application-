import { useEffect, useRef, useState } from 'react';
import {
  ScrollView, StyleSheet, View,
  type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance,
} from 'react-native';
import { useIsFocused, useRouter } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';

import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';
import { HOME_BANNERS } from './homeBannerContent';
import { HomeBannerSlide } from './HomeBannerSlide';

const BANNER_INTERVAL_MS = 3200;

export function HomeBannerCarousel() {
  const theme = useTheme();
  const router = useRouter();
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const scroll = useRef<ScrollViewInstance>(null);
  const current = useRef(0);
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(0);
  const [isTouching, setIsTouching] = useState(false);

  useEffect(() => {
    if (width && current.current) {
      scroll.current?.scrollTo({ x: width * current.current, animated: false });
    }
  }, [width]);

  useEffect(() => {
    if (!width || !focused || reducedMotion || isTouching) return;

    const timer = setTimeout(() => {
      const next = (selected + 1) % HOME_BANNERS.length;
      scroll.current?.scrollTo({ x: width * next, animated: next !== 0 });
    }, BANNER_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [focused, isTouching, reducedMotion, selected, width]);

  const onScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.max(0, Math.min(HOME_BANNERS.length - 1, Math.round(nativeEvent.contentOffset.x / width)));
    if (index !== current.current) {
      current.current = index;
      setSelected(index);
    }
  };

  return (
    <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)} accessibilityLabel="Featured actions">
      {width > 0 ? (
        <ScrollView
          ref={scroll}
          horizontal
          pagingEnabled
          snapToInterval={width}
          decelerationRate="fast"
          disableIntervalMomentum
          bounces={false}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={onScroll}
          onTouchStart={() => setIsTouching(true)}
          onTouchEnd={() => setIsTouching(false)}
          onTouchCancel={() => setIsTouching(false)}
          testID="home-banner-carousel"
        >
          {HOME_BANNERS.map((banner, index) => (
            <View key={banner.id} style={{ width }}
              accessibilityElementsHidden={selected !== index}
              importantForAccessibility={selected === index ? 'auto' : 'no-hide-descendants'}
              aria-hidden={selected !== index}>
              <HomeBannerSlide banner={banner} onPress={() => router.push(banner.href)} />
            </View>
          ))}
        </ScrollView>
      ) : (
        <HomeBannerSlide banner={HOME_BANNERS[0]} onPress={() => router.push(HOME_BANNERS[0].href)} />
      )}

      <View style={styles.pagination} accessibilityRole="tablist" accessibilityLabel="Choose a banner">
        {HOME_BANNERS.map((banner, index) => (
          <Touchable
            key={banner.id}
            onPress={() => scroll.current?.scrollTo({ x: width * index, animated: false })}
            accessibilityRole="tab"
            accessibilityLabel={'Show banner ' + (index + 1) + ' of ' + HOME_BANNERS.length + '. ' + banner.title}
            aria-selected={selected === index}
            haptic="selection"
            style={styles.dotButton}
          >
            <View style={[
              styles.dot,
              selected === index
                ? { width: 18, backgroundColor: theme.colors.accent }
                : { width: 6, backgroundColor: theme.colors.textMuted },
            ]} />
          </Touchable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dotButton: { alignItems: 'center', justifyContent: 'center', width: 36, height: 30 },
  dot: { height: 5, borderRadius: 3 },
});
