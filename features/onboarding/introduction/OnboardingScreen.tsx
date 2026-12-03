import { ScrollView, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { SLIDE_ART } from '@/components/onboarding/SlideArt';
import { SLIDES } from './Onboarding.shared';
import { styles } from './Onboarding.styles';
import { useOnboarding } from './useOnboarding';

export default function OnboardingScreen() {
  const {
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
    openDemo,
    next,
    onMomentumEnd,
  } = useOnboarding();

  return (
    <Screen>
      <View style={styles.progressRow}>
        <View style={styles.dashes}>
          {SLIDES.map((slide, slideIndex) => (
            <Animated.View
              key={slide.eyebrow}
              layout={reduceMotion ? undefined : LinearTransition.springify().damping(22)}
              style={[
                styles.dash,
                {
                  width: slideIndex === index ? 28 : 8,
                  backgroundColor:
                    slideIndex === index ? theme.colors.text : theme.colors.border,
                },
              ]}
            />
          ))}
        </View>
        <AppText variant="label" tone="muted">
          {SLIDES[index].eyebrow}
        </AppText>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        onLayout={() => scrollRef.current?.scrollTo({ x: width * index, animated: false })}
        style={styles.pager}
      >
        {SLIDES.map((slide, slideIndex) => {
          const Art = SLIDE_ART[slideIndex];
          return (
            <ScrollView
              key={slide.eyebrow}
              style={{ width }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.slide, shortLayout && styles.shortSlide]}
            >
              <Art width={artWidth} height={artHeight} />

              <View style={[styles.copy, shortLayout && styles.shortCopy]}>
                <AppText variant="display">{slide.headline}</AppText>
                <AppText variant="body" tone="muted" style={styles.body}>
                  {slide.body}
                </AppText>
              </View>
            </ScrollView>
          );
        })}
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 20 }]}>
        <Button
          label="Continue as guest"
          variant="ghost"
          size="lg"
          onPress={openDemo}
          style={styles.skip}
          accessibilityHint="Open the dashboard without signing in"
        />
        <Button
          label={isLast ? 'Get started' : 'Next'}
          variant="primary"
          size="lg"
          onPress={next}
          style={styles.next}
        />
      </View>
    </Screen>
  );
}
