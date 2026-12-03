import { StyleSheet, View } from 'react-native';
import { Delete } from 'lucide-react-native';

import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { appendAmountDigit } from '@/utils/amountEntry';
import { Touchable } from './Pressable';
import { AppText } from './Text';

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'delete'],
] as const;

interface AmountKeypadProps {
  value: string;
  onChange: (value: string) => void;
}

export function AmountKeypad({ value, onChange }: AmountKeypadProps) {
  const theme = useTheme();

  return (
    <View accessibilityLabel="Amount keypad" style={styles.grid}>
      {KEYS.map((row) => (
        <View key={row[0]} style={styles.row}>
          {row.map((key) => {
            const deleting = key === 'delete';
            const decimal = key === '.';
            const disabled = deleting ? value.length === 0 : decimal && value.includes('.');
            return (
              <Touchable
                key={key}
                onPress={() => onChange(deleting ? value.slice(0, -1) : appendAmountDigit(value, key))}
                disabled={disabled}
                accessibilityLabel={deleting ? 'Delete digit' : decimal ? 'Decimal point' : key}
                haptic="selection"
                pressScale={0.94}
                style={[styles.key, {
                  backgroundColor: deleting || decimal ? theme.colors.surfaceAlt : theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.lg,
                }, disabled && styles.disabled]}
              >
                {deleting ? (
                  <Delete size={21} strokeWidth={1.7} color={theme.colors.text} />
                ) : (
                  <AppText variant="titleLg" numeric>{key}</AppText>
                )}
              </Touchable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  key: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  disabled: { opacity: 0.55 },
});
