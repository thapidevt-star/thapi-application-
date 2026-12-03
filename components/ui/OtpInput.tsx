import { memo, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { haptics } from '@/lib/haptics';

import { AppText } from './Text';
import { Touchable } from './Pressable';
import { useTheme } from '@/hooks/useTheme';

export interface OtpInputProps {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  error?: string | null;
  disabled?: boolean;
  autoFocus?: boolean;
  style?: ViewStyle;
}

function OtpInputImpl({
  value,
  onChange,
  onComplete,
  length = 6,
  error,
  disabled = false,
  autoFocus = true,
  style,
}: OtpInputProps) {
  const theme = useTheme();
  const inputRef = useRef<TextInputInstance>(null);
  const reduceMotion = useReducedMotion();
  const shake = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  useEffect(() => {
    if (!error) return;
    haptics.error();
    if (reduceMotion) return;
    shake.set(withSequence(
      withTiming(-8, { duration: 55 }),
      withTiming(8, { duration: 55 }),
      withTiming(-5, { duration: 55 }),
      withTiming(0, { duration: 55 })
    ));
  }, [error, reduceMotion, shake]);

  const handleChange = useCallback(
    (text: string) => {
      const digits = text.replace(/\D/g, '').slice(0, length);
      onChange(digits);
      if (digits.length === length) onComplete?.(digits);
    },
    [length, onChange, onComplete]
  );

  const focusInput = useCallback(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  return (
    <View style={style}>
      <Touchable
        onPress={focusInput}
        haptic="none"
        pressScale={1}
        accessibilityRole="none"
        style={styles.wrap}
      >
        <Animated.View
          style={[styles.boxes, shakeStyle]}
          accessibilityRole="progressbar"
          accessibilityLabel={`${value.length} of ${length} digits entered`}
        >
          {Array.from({ length }).map((_, index) => {
            const filled = index < value.length;
            const active = index === value.length;
            return (
              <View
                key={index}
                style={[
                  styles.box,
                  {
                    borderColor: error
                      ? theme.colors.danger
                      : active
                        ? theme.colors.accent
                        : theme.colors.inputBorder,
                    backgroundColor: theme.colors.inputSurface,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <AppText variant="titleLg" numeric>
                  {filled ? value[index] : ''}
                </AppText>
              </View>
            );
          })}
        </Animated.View>

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={handleChange}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          importantForAutofill="yes"
          maxLength={length}
          autoFocus={autoFocus}
          editable={!disabled}
          caretHidden
          contextMenuHidden={false}
          accessibilityLabel="Verification code"
          style={styles.hiddenInput}
        />
      </Touchable>

      <View style={styles.errorSlot}>
        {error ? (
          <AppText variant="label" tone="danger" center>
            {error}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const BOX_SIZE = 48;

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  boxes: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  box: {
    width: BOX_SIZE,
    height: BOX_SIZE * 1.15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0,
  },
  errorSlot: {
    minHeight: 22,
    justifyContent: 'center',
    marginTop: 12,
  },
});

export const OtpInput = memo(OtpInputImpl);
