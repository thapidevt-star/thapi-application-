import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Minus, Plus } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import type { Currency } from '@/types/domain';
import { formatMinor } from '@/utils/money';

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  min?: number;
  label?: string;
  unitPrice?: number | null;
  currency?: Currency;
  noun?: string;
}

function QuantityStepperImpl({
  value,
  onChange,
  max = 20,
  min = 1,
  label = 'How many?',
  unitPrice = null,
  currency = 'NGN',
  noun = 'PINs',
}: QuantityStepperProps) {
  const theme = useTheme();

  const canDecrease = value > min;
  const canIncrease = value < max;
  const extended = unitPrice !== null ? unitPrice * value : null;

  return (
    <View>
      <AppText variant="label" tone="muted" style={styles.label}>
        {label}
      </AppText>

      <View
        style={[
          styles.row,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <View style={styles.body}>
          <AppText variant="bodyMedium">
            {value} {value === 1 ? noun.replace(/s$/, '') : noun}
          </AppText>
          {extended !== null ? (
            <Animated.View entering={FadeIn.duration(140)}>
              <AppText variant="captionLg" tone="muted" numeric>
                {formatMinor(unitPrice ?? 0, currency)} each · {formatMinor(extended, currency)}
              </AppText>
            </Animated.View>
          ) : (
            <AppText variant="captionLg" tone="muted">
              Up to {max} in one purchase
            </AppText>
          )}
        </View>

        <View style={styles.controls}>
          <StepButton
            direction="down"
            disabled={!canDecrease}
            onPress={() => onChange(value - 1)}
          />
          <AppText variant="title" numeric center style={styles.count}>
            {value}
          </AppText>
          <StepButton direction="up" disabled={!canIncrease} onPress={() => onChange(value + 1)} />
        </View>
      </View>
    </View>
  );
}

function StepButton({
  direction,
  disabled,
  onPress,
}: {
  direction: 'up' | 'down';
  disabled: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const Icon = direction === 'up' ? Plus : Minus;

  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      pressScale={0.9}
      accessibilityRole="button"
      accessibilityLabel={direction === 'up' ? 'One more' : 'One fewer'}
      accessibilityState={{ disabled }}
      style={[
        styles.step,
        {
          backgroundColor: disabled
            ? theme.colors.surfaceAlt
            : withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.18 : 0.12),
          borderRadius: theme.radius.pill,
        },
      ]}
    >
      <Icon
        size={16}
        strokeWidth={2.4}
        color={disabled ? theme.colors.textMuted : theme.colors.accent}
      />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  body: {
    flex: 1,
    gap: 3,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  step: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    minWidth: 34,
  },
});

export const QuantityStepper = memo(QuantityStepperImpl);
