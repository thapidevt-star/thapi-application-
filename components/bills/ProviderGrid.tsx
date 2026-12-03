import { memo, useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Check, ChevronDown } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import type { Provider } from '@/hooks/useProviders';
import { COLUMNS, styles } from './ProviderGrid.styles';

export interface ProviderGridProps {
  providers: Provider[];
  selectedId: string | null;
  onSelect: (provider: Provider) => void;
  loading?: boolean;
  label?: string;
  collapseAfterRows?: number;
}

function ProviderGridImpl({
  providers,
  selectedId,
  onSelect,
  loading = false,
  label,
  collapseAfterRows = 2,
}: ProviderGridProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);

  const limit = collapseAfterRows * COLUMNS;
  const collapsible = providers.length > limit;

  const visible = useMemo(() => {
    if (!collapsible || expanded) return providers;
    const head = providers.slice(0, limit);
    const selected = providers.find((entry) => entry.id === selectedId);
    if (selected && !head.includes(selected)) head[limit - 1] = selected;
    return head;
  }, [collapsible, expanded, limit, providers, selectedId]);

  const heading = label ? (
    <AppText variant="label" tone="muted" style={styles.label}>
      {label}
    </AppText>
  ) : null;

  if (loading) {
    return (
      <View>
        {heading}
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((index) => (
            <View key={index} style={[styles.cell, styles.provider]}>
              <Skeleton width={58} height={58} radius={20} />
              <Skeleton width={40} height={11} radius={theme.radius.pill} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View>
      {heading}

      <Animated.View
        style={styles.grid}
        layout={reduceMotion ? undefined : LinearTransition.duration(220)}
      >
        {visible.map((provider) => {
          const active = provider.id === selectedId;
          const down = provider.maintenanceMessage !== null;
          return (
            <Animated.View
              key={provider.id}
              style={styles.cell}
              entering={reduceMotion ? undefined : FadeIn.duration(160)}
              layout={reduceMotion ? undefined : LinearTransition.duration(220)}
            >
              <Touchable
                onPress={() => onSelect(provider)}
                disabled={down}
                haptic="selection"
                pressScale={0.94}
                accessibilityRole="radio"
                accessibilityState={{ selected: active, disabled: down }}
                accessibilityLabel={
                  down ? `${provider.name}, unavailable` : provider.name
                }
                style={[styles.provider, down ? styles.down : null]}
              >
                <View
                  style={[
                    styles.tile,
                    {
                      backgroundColor: provider.logo ? '#FFFFFF' : theme.colors.surfaceAlt,
                      borderColor: active ? theme.colors.accent : theme.colors.border,
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                >
                  {provider.logo ? (
                    <Image
                      source={provider.logo}
                      style={styles.logo}
                      contentFit="contain"
                      accessibilityIgnoresInvertColors
                    />
                  ) : (
                    <AppText variant="bodyMedium" tone="muted">
                      {provider.short.slice(0, 2).toUpperCase()}
                    </AppText>
                  )}

                  {active ? (
                    <View style={[styles.tick, { backgroundColor: theme.colors.accent }]}>
                      <Check size={11} strokeWidth={3} color={theme.colors.onAccent} />
                    </View>
                  ) : null}
                </View>

                <AppText
                  variant="caption"
                  numberOfLines={1}
                  center
                  style={[
                    styles.name,
                    { color: active ? theme.colors.text : theme.colors.textMuted },
                  ]}
                >
                  {provider.short}
                </AppText>
              </Touchable>
            </Animated.View>
          );
        })}
      </Animated.View>

      {collapsible ? (
        <Touchable
          onPress={() => setExpanded((current) => !current)}
          haptic="selection"
          pressScale={0.97}
          accessibilityRole="button"
          style={[
            styles.toggle,
            {
              backgroundColor: withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.14 : 0.1),
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <AppText variant="label" tone="accent">
            {expanded ? 'Show less' : `See all ${providers.length}`}
          </AppText>
          <ChevronDown
            size={14}
            strokeWidth={2}
            color={theme.colors.accent}
            style={expanded ? styles.chevronUp : undefined}
          />
        </Touchable>
      ) : null}
    </View>
  );
}

export const ProviderGrid = memo(ProviderGridImpl);
