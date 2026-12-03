import { memo, useCallback, useMemo } from 'react';
import { StyleSheet, TextInput, View, type ViewStyle } from 'react-native';

import { AppText } from './Text';
import { Chip } from './Chip';
import { useTheme } from '@/hooks/useTheme';
import type { Currency } from '@/types/domain';
import { CURRENCY_SYMBOL, formatMinor, minorToMajorInput, parseMajorToMinor } from '@/utils/money';

export interface AmountInputProps {
  value: number | null;
  onChange: (minor: number | null) => void;
  currency: Currency;
  presets?: readonly number[];
  label?: string;
  hint?: string;
  error?: string;
  max?: number | null;
  maxLabel?: string;
  autoFocus?: boolean;
  style?: ViewStyle;
}

function AmountInputImpl({
  value,
  onChange,
  currency,
  presets,
  label,
  hint,
  error,
  max,
  maxLabel = 'Available',
  autoFocus = false,
  style,
}: AmountInputProps) {
  const theme = useTheme();

  const text = useMemo(() => (value === null ? '' : minorToMajorInput(value)), [value]);

  const handleChangeText = useCallback(
    (next: string) => {
      if (next.trim() === '') {
        onChange(null);
        return;
      }
      const minor = parseMajorToMinor(next);
      if (minor === null) return;
      onChange(minor);
    },
    [onChange]
  );

  const overMax = max !== null && max !== undefined && value !== null && value > max;

  return (
    <View style={style}>
      {label ? (
        <AppText variant="label" tone="muted" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.field,
          {
            backgroundColor: theme.colors.inputSurface,
            borderRadius: theme.radius.xl,
            borderColor: error || overMax ? theme.colors.danger : theme.colors.inputBorder,
          },
        ]}
      >
        <AppText variant="displayLg" tone="muted" numeric style={styles.symbol}>
          {CURRENCY_SYMBOL[currency]}
        </AppText>
        <TextInput
          value={text}
          onChangeText={handleChangeText}
          keyboardType="decimal-pad"
          inputMode="decimal"
          placeholder="0"
          placeholderTextColor={theme.colors.textMuted}
          selectionColor={theme.colors.accent}
          autoFocus={autoFocus}
          maxFontSizeMultiplier={1.2}
          accessibilityLabel={label ?? 'Amount'}
          style={[
            styles.input,
            theme.type.displayLg,
            theme.tabularNums,
            { color: theme.colors.text },
          ]}
        />
      </View>

      {max !== null && max !== undefined ? (
        <AppText
          variant="captionLg"
          tone={overMax ? 'danger' : 'muted'}
          numeric
          style={styles.helper}
        >
          {overMax
            ? `That is more than your ${maxLabel.toLowerCase()} of ${formatMinor(max, currency)}.`
            : `${maxLabel} ${formatMinor(max, currency)}`}
        </AppText>
      ) : null}

      {error ? (
        <AppText variant="captionLg" tone="danger" style={styles.helper}>
          {error}
        </AppText>
      ) : hint && !overMax ? (
        <AppText variant="captionLg" tone="muted" style={styles.helper}>
          {hint}
        </AppText>
      ) : null}

      {presets && presets.length > 0 ? (
        <View style={styles.presets}>
          {presets.map((preset) => (
            <Chip
              key={preset}
              label={formatMinor(preset, currency, { compactZeroMinor: true })}
              active={value === preset}
              onPress={() => onChange(preset)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 10,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderWidth: 1,
    gap: 6,
  },
  symbol: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    padding: 0,
  },
  helper: {
    marginTop: 10,
    marginLeft: 4,
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
});

export const AmountInput = memo(AmountInputImpl);
