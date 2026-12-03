import { memo, useCallback, useEffect } from 'react';
import { View, useWindowDimensions, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { haptics } from '@/lib/haptics';
import { Delete, Fingerprint } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { SHORT_WINDOW_HEIGHT } from './layout/screenMetrics';
import { useTheme } from '@/hooks/useTheme';
import { PIN_MAX_LENGTH, TRANSACTION_PIN_LENGTH } from '@/utils/validation/pin';
import { PinDot } from './pin-pad/PinDot';
import { PinKey } from './pin-pad/PinKey';
import { styles } from './pin-pad/pinPad.styles';

export interface PinPadProps {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (pin: string) => void;
  length?: number;
  title?: string;
  subtitle?: string;
  error?: string | null;
  onBiometric?: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

const WAVE_DURATION = 1150;

function PinPadImpl({
  value,
  onChange,
  onComplete,
  length = TRANSACTION_PIN_LENGTH,
  title,
  subtitle,
  error,
  onBiometric,
  loading = false,
  disabled = false,
  style,
}: PinPadProps) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const compact = height < SHORT_WINDOW_HEIGHT;
  const reduceMotion = useReducedMotion();
  const shake = useSharedValue(0);
  const wave = useSharedValue(0);

  const closed = disabled || loading;

  const dotsStyle = useAnimatedStyle(() => ({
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

  useEffect(() => {
    if (!loading || reduceMotion) {
      cancelAnimation(wave);
      wave.value = 0;
      return;
    }
    wave.value = 0;
    wave.value = withRepeat(
      withTiming(1, { duration: WAVE_DURATION, easing: Easing.inOut(Easing.quad) }),
      -1,
      false
    );
    return () => cancelAnimation(wave);
  }, [loading, reduceMotion, wave]);

  const keysStyle = useAnimatedStyle(() => ({
    opacity: withTiming(loading ? 0.3 : 1, { duration: 220 }),
    transform: [{ scale: withTiming(loading ? 0.97 : 1, { duration: 220 }) }],
  }));

  const press = useCallback(
    (digit: string) => {
      if (closed || value.length >= Math.min(length, PIN_MAX_LENGTH)) return;
      haptics.light();
      const next = value + digit;
      onChange(next);
      if (next.length === length) onComplete?.(next);
    },
    [closed, length, onChange, onComplete, value]
  );

  const backspace = useCallback(() => {
    if (closed || value.length === 0) return;
    haptics.selection();
    onChange(value.slice(0, -1));
  }, [closed, onChange, value]);

  const mutedKeys = disabled && !loading;

  return (
    <View style={style}>
      {title ? (
        <AppText variant="title" center style={styles.title}>
          {title}
        </AppText>
      ) : null}
      {subtitle ? (
        <AppText variant="body" tone="muted" center style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}

      <Animated.View
        style={[styles.dots, dotsStyle]}
        accessibilityRole="progressbar"
        accessibilityLabel={
          loading ? 'Confirming your PIN' : `${value.length} of ${length} digits entered`
        }
      >
        {Array.from({ length }).map((_, index) => (
          <PinDot
            key={index}
            index={index}
            total={length}
            filled={index < value.length}
            error={Boolean(error)}
            loading={loading}
            wave={wave}
          />
        ))}
      </Animated.View>

      <View style={styles.errorSlot}>
        {error ? (
          <AppText variant="label" tone="danger" center>
            {error}
          </AppText>
        ) : null}
      </View>

      <Animated.View style={[styles.grid, compact && styles.compactGrid, keysStyle]} pointerEvents={closed ? 'none' : 'auto'}>
        {KEYS.map((key) => (
          <PinKey
            key={key}
            label={key}
            compact={compact}
            onPress={() => press(key)}
            disabled={closed}
            muted={mutedKeys}
          />
        ))}

        {onBiometric ? (
          <PinKey
            label=""
            accessibilityLabel="Unlock with biometrics"
            compact={compact}
            onPress={onBiometric}
            disabled={closed}
            muted={mutedKeys}
            icon={<Fingerprint size={24} strokeWidth={1.5} color={theme.colors.text} />}
          />
        ) : (
          <View style={styles.keySpacer} />
        )}

        <PinKey label="0" compact={compact} onPress={() => press('0')} disabled={closed} muted={mutedKeys} />

        <PinKey
          label=""
          accessibilityLabel="Delete the last digit"
          compact={compact}
          onPress={backspace}
          disabled={closed || value.length === 0}
          muted={(disabled || value.length === 0) && !loading}
          icon={<Delete size={22} strokeWidth={1.5} color={theme.colors.text} />}
        />
      </Animated.View>
    </View>
  );
}

export const PinPad = memo(PinPadImpl);
