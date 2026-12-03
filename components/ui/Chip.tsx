import { memo, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from './Text';
import { Touchable } from './Pressable';
import { useTheme } from '@/hooks/useTheme';

export interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: (props: { color: string; size: number }) => ReactNode;
  disabled?: boolean;
  style?: ViewStyle;
}

function ChipImpl({ label, active = false, onPress, icon, disabled = false, style }: ChipProps) {
  const theme = useTheme();

  const background = active ? theme.colors.accent : theme.colors.surfaceAlt;
  const content = active ? theme.colors.onAccent : theme.colors.textMuted;

  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      pressScale={0.94}
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled }}
      accessibilityLabel={label}
      style={[
        styles.chip,
        {
          backgroundColor: background,
          borderRadius: theme.radius.pill,
          opacity: disabled ? 0.4 : 1,
        },
        style ?? {},
      ]}
    >
      {icon ? icon({ color: content, size: 14 }) : null}
      <AppText variant="label" style={{ color: content }} numberOfLines={1}>
        {label}
      </AppText>
    </Touchable>
  );
}

export const Chip = memo(ChipImpl);

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  scrollable?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

function SegmentedImpl<T extends string>({
  options,
  value,
  onChange,
  scrollable = false,
  style,
  accessibilityLabel,
}: SegmentedProps<T>) {
  const theme = useTheme();

  const content = (
    <View style={styles.segmentRow} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel}>
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          active={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );

  if (!scrollable) {
    return (
      <View
        style={[
          styles.segmentShell,
          { backgroundColor: theme.colors.surface, borderRadius: theme.radius.pill },
          style ?? {},
        ]}
      >
        {content}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.segmentScroll}
      style={style}
    >
      {content}
    </ScrollView>
  );
}

export const Segmented = memo(SegmentedImpl) as typeof SegmentedImpl;

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 34,
  },
  segmentShell: {
    alignSelf: 'flex-start',
    padding: 4,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segmentScroll: {
    gap: 8,
    paddingRight: 20,
  },
});
