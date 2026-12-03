import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Check } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTheme } from '@/hooks/useTheme';
import type { BillVariation } from '@/types/domain';
import { formatMinor } from '@/utils/money';

export interface VariationListProps {
  variations: BillVariation[];
  selectedId: string | null;
  onSelect: (variation: BillVariation) => void;
  loading?: boolean;
  grouped?: boolean;
}

function VariationListImpl({
  variations,
  selectedId,
  onSelect,
  loading = false,
  grouped = false,
}: VariationListProps) {
  const theme = useTheme();

  const groups = useMemo(() => {
    if (!grouped) return [{ title: null as string | null, items: variations }];

    const buckets = new Map<string, BillVariation[]>();
    for (const variation of variations) {
      const key = normaliseValidity(variation.validity);
      const list = buckets.get(key) ?? [];
      list.push(variation);
      buckets.set(key, list);
    }

    const order = ['Daily', 'Weekly', 'Monthly', 'Longer', 'Other'];
    return order
      .filter((key) => buckets.has(key))
      .map((key) => ({ title: key, items: buckets.get(key) ?? [] }));
  }, [grouped, variations]);

  if (loading) {
    return (
      <View style={styles.list}>
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} height={64} radius={theme.radius.md} />
        ))}
      </View>
    );
  }

  if (variations.length === 0) {
    return (
      <EmptyState
        title="No plans available"
        body="This provider has no published plans right now. Try another one."
        compact
      />
    );
  }

  return (
    <View style={styles.groups}>
      {groups.map((group) => (
        <View key={group.title ?? 'all'} style={styles.group}>
          {group.title ? (
            <AppText variant="caption" tone="muted" uppercase style={styles.groupTitle}>
              {group.title}
            </AppText>
          ) : null}

          <View style={styles.list}>
            {group.items.map((variation) => {
              const active = variation.id === selectedId;
              return (
                <Touchable
                  key={variation.id}
                  onPress={() => onSelect(variation)}
                  pressScale={0.985}
                  haptic="selection"
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${variation.name}, ${formatMinor(variation.price, variation.currency)}`}
                  style={[
                    styles.row,
                    {
                      backgroundColor: theme.colors.surface,
                      borderRadius: theme.radius.md,
                      borderColor: active ? theme.colors.accent : theme.colors.border,
                    },
                  ]}
                >
                  <View style={styles.rowBody}>
                    <AppText variant="bodyMedium" numberOfLines={1}>
                      {variation.name}
                    </AppText>
                    {variation.validity ? (
                      <AppText variant="captionLg" tone="muted">
                        {variation.validity}
                      </AppText>
                    ) : null}
                  </View>

                  <View style={styles.rowTail}>
                    <AppText variant="bodyMedium" numeric>
                      {formatMinor(variation.price, variation.currency)}
                    </AppText>
                    {active ? (
                      <Check size={16} strokeWidth={2} color={theme.colors.accent} />
                    ) : null}
                  </View>
                </Touchable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

function normaliseValidity(validity: string | null | undefined): string {
  if (!validity) return 'Other';
  const text = validity.toLowerCase();
  if (/(^|\D)(1\s*day|24\s*hour|daily)/.test(text)) return 'Daily';
  if (/(week|7\s*day|14\s*day)/.test(text)) return 'Weekly';
  if (/(month|30\s*day|1\s*mon)/.test(text)) return 'Monthly';
  if (/(90\s*day|year|365)/.test(text)) return 'Longer';
  return 'Other';
}

const styles = StyleSheet.create({
  groups: {
    gap: 22,
  },
  group: {
    gap: 10,
  },
  groupTitle: {
    marginLeft: 4,
  },
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    borderWidth: 1,
  },
  rowBody: {
    flex: 1,
    gap: 3,
  },
  rowTail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});

export const VariationList = memo(VariationListImpl);
