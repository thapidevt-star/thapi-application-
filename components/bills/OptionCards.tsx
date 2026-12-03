import { StyleSheet, View } from 'react-native';
import { Check } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';

export interface OptionCardsProps<T extends string> {
  options: readonly { value: T; label: string; hint: string }[];
  value: T | null;
  onChange: (value: T) => void;
  label?: string;
}

export function OptionCards<T extends string>({
  options,
  value,
  onChange,
  label,
}: OptionCardsProps<T>) {
  const theme = useTheme();

  return (
    <View>
      {label ? (
        <AppText variant="label" tone="muted" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View style={styles.row}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <Touchable
              key={option.value}
              onPress={() => onChange(option.value)}
              haptic="selection"
              pressScale={0.97}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${option.label}. ${option.hint}`}
              style={[
                styles.card,
                {
                  backgroundColor: active
                    ? withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.16 : 0.1)
                    : theme.colors.surface,
                  borderColor: active ? theme.colors.accent : theme.colors.border,
                  borderRadius: theme.radius.lg,
                },
              ]}
            >
              <View style={styles.head}>
                <AppText variant="bodyMedium" numberOfLines={1}>
                  {option.label}
                </AppText>
                {active ? (
                  <View style={[styles.tick, { backgroundColor: theme.colors.accent }]}>
                    <Check size={10} strokeWidth={3} color={theme.colors.onAccent} />
                  </View>
                ) : null}
              </View>

              <AppText variant="caption" tone="muted">
                {option.hint}
              </AppText>
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  card: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 3,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tick: {
    width: 17,
    height: 17,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
