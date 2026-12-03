import { useRef } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { withAlpha } from '@/components/ui/Badge';
import { Touchable } from '@/components/ui/Pressable';
import { GUTTER } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'topup', label: 'Top up' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'bills', label: 'Bills' },
  { value: 'escrow', label: escrowCopy.tabLabel },
  { value: 'pending', label: 'Pending' },
  { value: 'wallet', label: 'Wallet' },
] as const;

export type ActivityFilter = (typeof FILTERS)[number]['value'];

interface ActivityFilterControlProps {
  value: ActivityFilter;
  onChange: (value: ActivityFilter) => void;
}

export function ActivityFilterControl({ value, onChange }: ActivityFilterControlProps) {
  const theme = useTheme();
  const activeColor = theme.scheme === 'light' ? '#09695D' : theme.colors.accent;
  const scroll = useRef<ScrollViewInstance>(null);
  const viewportWidth = useRef(0);
  const selectedEnd = useRef(0);

  const revealSelected = () => {
    if (!viewportWidth.current || !selectedEnd.current) return;
    scroll.current?.scrollTo({ x: Math.max(0, selectedEnd.current - viewportWidth.current), animated: false });
  };

  return (
    <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}
      onLayout={({ nativeEvent }) => {
        viewportWidth.current = nativeEvent.layout.width;
        revealSelected();
      }}>
      <View style={styles.row} accessibilityRole="tablist" accessibilityLabel="Filter history">
        {FILTERS.map(({ label, value: option }) => {
          const active = option === value;
          return (
            <Touchable key={option} onPress={() => onChange(option)} haptic="selection"
              accessibilityRole="tab" accessibilityLabel={label} aria-selected={active}
              onLayout={active ? ({ nativeEvent }) => {
                const { x, width } = nativeEvent.layout;
                selectedEnd.current = x + width + GUTTER * 2;
                revealSelected();
              } : undefined}
              style={[styles.tab, {
                backgroundColor: active ? withAlpha(theme.colors.accent, 0.14) : theme.colors.surface,
                borderColor: active ? 'transparent' : theme.colors.border,
                borderRadius: theme.radius.pill,
              }]}>
              <AppText variant="bodyMedium" style={{ color: active ? activeColor : theme.colors.text }}>{label}</AppText>
            </Touchable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tab: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
