import { PlanCategoryTabs } from './PlanCategoryTabs';
import { memo, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import type { BillVariation } from '@/types/domain';
import { formatMinor } from '@/utils/money';
import { HOT, describe } from './plans/formatPlan';
import type { Plan } from './plans/formatPlan';
import { shortlist, byPrice, categoryRank } from './plans/rankPlans';
import { styles } from './plans/planGrid.styles';

export interface PlanGridProps {
  variations: BillVariation[];
  selectedId: string | null;
  onSelect: (variation: BillVariation) => void;
  loading?: boolean;
  placeholder?: string;
}

function PlanGridImpl({
  variations,
  selectedId,
  onSelect,
  loading = false,
  placeholder,
}: PlanGridProps) {
  const theme = useTheme();
  const [tab, setTab] = useState<string | null>(null);

  const plans = useMemo(() => variations.map(describe), [variations]);

  const tabs = useMemo(() => {
    const byCategory = new Map<string, Plan[]>();
    for (const plan of plans) {
      const list = byCategory.get(plan.category) ?? [];
      list.push(plan);
      byCategory.set(plan.category, list);
    }

    const ordered = [...byCategory.entries()]
      .map(([key, items]) => ({ key, items: items.slice().sort(byPrice) }))
      .sort((a, b) => categoryRank(a.key, a.items) - categoryRank(b.key, b.items));

    const hot = shortlist(plans);
    if (ordered.length > 1 && hot.length >= 3) {
      return [{ key: HOT, items: hot }, ...ordered];
    }
    return ordered;
  }, [plans]);

  useEffect(() => {
    if (tabs.length === 0) {
      setTab(null);
      return;
    }
    setTab((current) => {
      if (current && tabs.some((entry) => entry.key === current)) return current;
      return tabs[0].key;
    });
  }, [tabs]);

  if (placeholder) {
    return (
      <View
        style={[
          styles.placeholder,
          { backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg },
        ]}
      >
        <AppText variant="body" tone="muted" center>
          {placeholder}
        </AppText>
      </View>
    );
  }

  if (loading) {
    return (
      <View>
        <View style={styles.tabs}>
          {[0, 1, 2, 3].map((index) => (
            <Skeleton
              key={index}
              width={index === 0 ? 64 : 86}
              height={36}
              radius={theme.radius.pill}
            />
          ))}
        </View>
        <View style={styles.grid}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <View key={index} style={styles.cell}>
              <Skeleton height={104} radius={theme.radius.lg} />
            </View>
          ))}
        </View>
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

  const active = tabs.find((entry) => entry.key === tab) ?? tabs[0];

  return (
    <View>
      <PlanCategoryTabs
        active={active}
        setTab={setTab}
        tabs={tabs}
        theme={theme}
      />

      <View style={styles.grid}>
        {active.items.map((plan) => {
          const { variation } = plan;
          const on = variation.id === selectedId;
          const price = formatMinor(variation.price, variation.currency, {
            compactZeroMinor: true,
          });
          return (
            <View key={variation.id} style={styles.cell}>
              <Touchable
                onPress={() => onSelect(variation)}
                haptic="selection"
                pressScale={0.96}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${plan.size ?? variation.name}, ${price}, valid for ${plan.duration}`}
                style={[
                  styles.card,
                  {
                    backgroundColor: on
                      ? withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.16 : 0.1)
                      : theme.colors.surface,
                    borderColor: on ? theme.colors.accent : theme.colors.border,
                    borderRadius: theme.radius.lg,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <AppText variant="titleLg" numberOfLines={1} numeric style={styles.size}>
                    {plan.size ?? variation.name}
                  </AppText>
                  {on ? (
                    <View style={[styles.tick, { backgroundColor: theme.colors.accent }]}>
                      <Check size={11} color={theme.colors.onAccent} strokeWidth={3} />
                    </View>
                  ) : null}
                </View>

                <AppText
                  variant="bodyMedium"
                  numeric
                  numberOfLines={1}
                  tone={on ? 'accent' : 'default'}
                >
                  {price}
                </AppText>

                <View
                  style={[
                    styles.duration,
                    {
                      backgroundColor: on
                        ? withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.2 : 0.14)
                        : theme.colors.surfaceAlt,
                      borderRadius: theme.radius.pill,
                    },
                  ]}
                >
                  <AppText variant="caption" numberOfLines={1} tone={on ? 'accent' : 'muted'}>
                    {plan.duration}
                  </AppText>
                </View>
              </Touchable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export const PlanGrid = memo(PlanGridImpl);
