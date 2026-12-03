import { memo, useCallback, useMemo } from 'react';
import { View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Copy, GraduationCap } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { useToast } from '@/store/ui';
import type { Deliverable } from '@/types/domain';
import { styles } from './PinDeliverable.styles';

export interface PinDeliverableProps {
  deliverable: Deliverable;
  title?: string;
}

function PinDeliverableImpl({ deliverable, title = 'Your PIN' }: PinDeliverableProps) {
  const theme = useTheme();
  const toast = useToast();

  const copy = useCallback(
    async (value: string, label: string) => {
      await Clipboard.setStringAsync(value);
      haptics.success();
      toast.show({ tone: 'success', message: `${label} copied.` });
    },
    [toast]
  );

  const items = useMemo(() => deliverable.items ?? [], [deliverable.items]);
  const multiple = items.length > 1;

  const copyAll = useCallback(() => {
    const text = items
      .map((item) => (item.serial ? `${item.serial} — ${item.pin}` : item.pin))
      .join('\n');
    void copy(text, `${items.length} PINs`);
  }, [copy, items]);

  const tint = withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.12 : 0.09);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: tint,
          borderColor: theme.colors.accent,
          borderRadius: theme.radius.xl,
        },
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.glyph,
            { backgroundColor: withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.2 : 0.14) },
          ]}
        >
          <GraduationCap size={16} strokeWidth={1.7} color={theme.colors.accent} />
        </View>
        <AppText variant="caption" tone="muted" uppercase style={styles.headerText}>
          {multiple ? `${title} · ${items.length}` : title}
        </AppText>

        {multiple ? (
          <Touchable
            onPress={copyAll}
            pressScale={0.95}
            accessibilityRole="button"
            accessibilityLabel={`Copy all ${items.length} PINs`}
            style={[
              styles.copyAll,
              {
                backgroundColor: withAlpha(
                  theme.colors.accent,
                  theme.scheme === 'dark' ? 0.2 : 0.14
                ),
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Copy size={12} strokeWidth={1.8} color={theme.colors.accent} />
            <AppText variant="caption" tone="accent">
              Copy all
            </AppText>
          </Touchable>
        ) : null}
      </View>

      {items.length > 0 ? (
        <View style={styles.list}>
          {items.map((item, index) => (
            <Touchable
              key={`${item.pin}-${index}`}
              onPress={() => void copy(item.pin, 'PIN')}
              pressScale={0.985}
              accessibilityRole="button"
              accessibilityLabel={`Copy PIN ${item.pin}${item.serial ? `, serial ${item.serial}` : ''}`}
              style={[
                styles.item,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.md,
                },
              ]}
            >
              <View style={styles.itemBody}>
                {item.serial ? (
                  <AppText variant="caption" tone="muted" numeric>
                    Serial {item.serial}
                  </AppText>
                ) : null}
                <AppText variant="titleLg" numeric selectable>
                  {item.pin}
                </AppText>
              </View>
              <Copy size={18} strokeWidth={1.5} color={theme.colors.accent} />
            </Touchable>
          ))}
        </View>
      ) : (
        <Touchable
          onPress={() => void copy(deliverable.display, 'PIN')}
          pressScale={0.985}
          accessibilityRole="button"
          accessibilityLabel={`Copy ${deliverable.display}`}
          style={[
            styles.item,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
            },
          ]}
        >
          <AppText variant="titleLg" numeric selectable style={styles.displayText}>
            {deliverable.display}
          </AppText>
          <Copy size={18} strokeWidth={1.5} color={theme.colors.accent} />
        </Touchable>
      )}

      <AppText variant="caption" tone="muted" style={styles.footnote}>
        {multiple
          ? 'Each PIN works once. They stay on this receipt, so you can come back for them.'
          : 'Anyone with this PIN can use it. It stays on this receipt, so you can come back for it.'}
      </AppText>
    </View>
  );
}

export const PinDeliverable = memo(PinDeliverableImpl);
