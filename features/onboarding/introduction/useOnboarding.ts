import { useCallback, useRef, useState } from 'react';
import { useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import { CONTENT_MAX_WIDTH, SHORT_WINDOW_HEIGHT } from '@/components/ui/layout/screenMetrics';
import { useTheme } from '@/hooks/useTheme';
import { KV_KEYS, kv } from '@/lib/kv';
import { useSessionStore } from '@/store/session';
import { SLIDES } from './Onboarding.shared';

export function useOnboarding() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height } = useWindowDimensions();
  const width = Math.min(windowWidth - insets.left - insets.right, CONTENT_MAX_WIDTH);
  const reduceMotion = useReducedMotion();
  const enterDemo = useSessionStore((state) => state.enterDemo);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);

  const shortLayout = height < SHORT_WINDOW_HEIGHT && width >= 520;
  const artHeight = Math.min(height * (shortLayout ? 0.52 : 0.42), 420);
  const artWidth = shortLayout ? width * 0.4 : Math.min(width, artHeight * 1.4);
  const isLast = index === SLIDES.length - 1;

  const finish = useCallback(() => {
    kv.set(KV_KEYS.onboardingSeen, 'true');
    router.replace('/(auth)/register');
  }, [router]);

  const openDemo = useCallback(() => {
    if (enterDemo()) router.replace('/(tabs)');
  }, [enterDemo, router]);

  const next = useCallback(() => {
    if (isLast) {
      finish();
      return;
    }
    const nextIndex = index + 1;
    setIndex(nextIndex);
    scrollRef.current?.scrollTo({ x: width * nextIndex, animated: !reduceMotion });
  }, [finish, index, isLast, reduceMotion, width]);

  const onMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const page = Math.round(event.nativeEvent.contentOffset.x / width);
      setIndex(page);
    },
    [width]
  );

  return {
    theme,
    insets,
    width,
    reduceMotion,
    scrollRef,
    index,
    artHeight,
    artWidth,
    shortLayout,
    isLast,
    finish,
    openDemo,
    next,
    onMomentumEnd,
  };
}
