import { useCallback, useMemo, useState } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format, isValid, parse } from 'date-fns';
import { Calendar } from 'lucide-react-native';

import { AppText } from './Text';
import { Button } from './Button';
import { Sheet } from './Sheet';
import { Touchable } from './Pressable';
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

const DATE_FORMAT = 'yyyy-MM-dd';

function parseValue(value: string | undefined): Date | null {
  if (!value) return null;
  const parsed = parse(value, DATE_FORMAT, new Date());
  return isValid(parsed) ? parsed : null;
}

export function DateField({
  label,
  value,
  onChange,
  placeholder = 'Select a date',
  hint,
  error,
  minimumDate,
  maximumDate,
  containerStyle,
}: DateFieldProps) {
  const theme = useTheme();
  const [iosPickerOpen, setIosPickerOpen] = useState(false);
  const [draft, setDraft] = useState<Date | null>(null);

  const selected = parseValue(value);
  const fallback = useMemo(() => maximumDate ?? new Date(), [maximumDate]);

  const commit = useCallback((date: Date) => onChange(format(date, DATE_FORMAT)), [onChange]);

  const openPicker = useCallback(() => {
    const initial = selected ?? fallback;

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: initial,
        mode: 'date',
        display: 'default',
        minimumDate,
        maximumDate,
        onChange: (event, date) => {
          if (event.type === 'set' && date) commit(date);
        },
      });
      return;
    }

    setDraft(initial);
    setIosPickerOpen(true);
  }, [commit, fallback, maximumDate, minimumDate, selected]);

  const borderColor = error ? theme.colors.danger : theme.colors.inputBorder;

  return (
    <View style={containerStyle}>
      {label ? (
        <AppText variant="label" tone="muted" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <Touchable
        onPress={openPicker}
        pressScale={0.98}
        accessibilityRole="button"
        accessibilityLabel={label ?? 'Choose a date'}
        accessibilityValue={selected ? { text: format(selected, 'd MMMM yyyy') } : undefined}
        style={[
          styles.field,
          { backgroundColor: theme.colors.inputSurface, borderRadius: theme.radius.lg, borderColor },
        ]}
      >
        <AppText variant="bodyLg" tone={selected ? 'default' : 'muted'} style={styles.value}>
          {selected ? format(selected, 'd MMM yyyy') : placeholder}
        </AppText>
        <Calendar size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
      </Touchable>

      {error ? (
        <AppText variant="captionLg" tone="danger" style={styles.helper}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="captionLg" tone="muted" style={styles.helper}>
          {hint}
        </AppText>
      ) : null}

      {Platform.OS === 'ios' ? (
        <Sheet
          open={iosPickerOpen}
          onClose={() => setIosPickerOpen(false)}
          title={label ?? 'Choose a date'}
          footer={
            <Button
              label="Done"
              fullWidth
              size="lg"
              onPress={() => {
                if (draft) commit(draft);
                setIosPickerOpen(false);
              }}
            />
          }
        >
          <DateTimePicker
            value={draft ?? fallback}
            mode="date"
            display="spinner"
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            onChange={(_event, date) => date && setDraft(date)}
            style={styles.spinner}
          />
        </Sheet>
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
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  value: {
    flex: 1,
  },
  helper: {
    marginTop: 8,
    marginLeft: 4,
  },
  spinner: {
    alignSelf: 'center',
  },
});
