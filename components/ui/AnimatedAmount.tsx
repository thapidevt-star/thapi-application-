import { memo, useEffect, useRef } from 'react';
import { StyleSheet, TextInput, type TextInputProps, type TextStyle } from 'react-native';
import Animated, {
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/useTheme';
import { duration, easing } from '@/constants/motion';
import { CURRENCY_SYMBOL } from '@/utils/money';
import type { Currency } from '@/types/domain';

type NativeTextProps = TextInputProps & { text?: string };

const AnimatedTextInput = Animated.createAnimatedComponent(
  TextInput as unknown as React.ComponentType<NativeTextProps>
);

export interface AnimatedAmountProps {
  value: number;
  currency: Currency;
  style?: TextStyle | TextStyle[];
  hidden?: boolean;
  color?: string;
  accessibilityLabel?: string;
}

function formatWorklet(minor: number, symbol: string): string {
  'worklet';
  const negative = minor < 0;
  const abs = Math.abs(Math.trunc(minor));
  const major = Math.floor(abs / 100);
  const rest = abs % 100;

  const majorText = String(major);
  let grouped = '';
  for (let i = 0; i < majorText.length; i += 1) {
    if (i > 0 && (majorText.length - i) % 3 === 0) grouped += ',';
    grouped += majorText[i];
  }

  const minorText = rest < 10 ? `0${rest}` : String(rest);
  return `${negative ? '-' : ''}${symbol}${grouped}.${minorText}`;
}

function AnimatedAmountImpl({
  value,
  currency,
  style,
  hidden = false,
  color,
  accessibilityLabel,
}: AnimatedAmountProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const displayed = useSharedValue(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current || reduceMotion) {
      displayed.value = value;
      hasAnimated.current = true;
      return;
    }
    hasAnimated.current = true;
    displayed.value = withTiming(value, { duration: duration.count, easing: easing.out });
  }, [displayed, reduceMotion, value]);

  const symbol = CURRENCY_SYMBOL[currency];

  const animatedProps = useAnimatedProps(() => ({
    text: formatWorklet(displayed.value, symbol),
  }));

  if (hidden) {
    return (
      <Animated.Text
        style={[theme.type.displayLg, theme.tabularNums, { color: color ?? theme.hero.text }, style]}
        accessibilityLabel="Balance hidden"
      >
        ••••••
      </Animated.Text>
    );
  }

  return (
    <AnimatedTextInput
      editable={false}
      pointerEvents="none"
      underlineColorAndroid="transparent"
      accessible
      accessibilityLabel={accessibilityLabel}
      maxFontSizeMultiplier={1.2}
      defaultValue={formatWorklet(value, symbol)}
      animatedProps={animatedProps}
      style={[
        styles.input,
        theme.type.displayLg,
        theme.tabularNums,
        { color: color ?? theme.hero.text },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    padding: 0,
    margin: 0,
  },
});

export const AnimatedAmount = memo(AnimatedAmountImpl);
