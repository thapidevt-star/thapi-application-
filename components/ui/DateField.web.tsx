import { createElement, useId, type ChangeEvent } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from './Text';
import { useTheme } from '@/hooks/useTheme';

export interface DateFieldProps {
  label?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  containerStyle?: ViewStyle;
}

function toDateAttr(date: Date | undefined): string | undefined {
  if (!date) return undefined;
  return `${date.getFullYear().toString().padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function DateField({
  label,
  value,
  onChange,
  hint,
  error,
  minimumDate,
  maximumDate,
  containerStyle,
}: DateFieldProps) {
  const theme = useTheme();
  const id = useId();
  const borderColor = error ? theme.colors.danger : theme.colors.inputBorder;

  const input = createElement('input', {
    id,
    type: 'date',
    value: value ?? '',
    min: toDateAttr(minimumDate),
    max: toDateAttr(maximumDate),
    onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value),
    pattern: '\\d{4}-\\d{2}-\\d{2}',
    style: {
      font: 'inherit',
      color: theme.colors.text,
      background: 'transparent',
      border: 0,
      outline: 'none',
      flex: 1,
      minWidth: 0,
      colorScheme: theme.scheme,
    },
  });

  return (
    <View style={containerStyle}>
      {label ? (
        <AppText variant="label" tone="muted" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.field,
          { backgroundColor: theme.colors.inputSurface, borderRadius: theme.radius.lg, borderColor },
        ]}
      >
        {input}
      </View>

      {error ? (
        <AppText variant="captionLg" tone="danger" style={styles.helper}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="captionLg" tone="muted" style={styles.helper}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  helper: {
    marginTop: 8,
    marginLeft: 4,
  },
});
