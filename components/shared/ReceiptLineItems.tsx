import { View } from 'react-native';
import { Copy } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Divider } from '@/components/ui/Card';
import { Touchable } from '@/components/ui/Pressable';
import { styles } from './ReceiptView.styles';
import type { Theme } from '@/constants/theme';
import type { ReceiptLine } from './receiptLines';

type ReceiptLineItemsProps = {
  theme: Theme;
  copy: (value: string, label: string) => Promise<void>;
  rows: ReceiptLine[];
};

export function ReceiptLineItems({ copy, rows, theme }: ReceiptLineItemsProps) {
  return (
    <>
      <View
        style={[
          styles.details,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.xl,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {rows.map((row, index) => (
          <View key={`${row.label}-${index}`}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.row}>
              <View style={styles.rowLabel}>
                <AppText variant="label" tone="muted">
                  {row.label}
                </AppText>
                {row.hint ? (
                  <AppText variant="caption" tone="muted">
                    {row.hint}
                  </AppText>
                ) : null}
              </View>

              {row.copyable ? (
                <Touchable
                  onPress={() => void copy(row.value, row.label)}
                  pressScale={0.96}
                  accessibilityLabel={`Copy ${row.label.toLowerCase()} ${row.value}`}
                  style={styles.copyable}
                >
                  <AppText variant="label" numeric numberOfLines={1} style={styles.rowValue}>
                    {row.value}
                  </AppText>
                  <Copy size={13} strokeWidth={1.5} color={theme.colors.textMuted} />
                </Touchable>
              ) : (
                <AppText variant="label" numeric numberOfLines={2} style={styles.rowValue}>
                  {row.value}
                </AppText>
              )}
            </View>
          </View>
        ))}
      </View>
    </>
  );
}
