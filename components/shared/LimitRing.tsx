import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import { formatMinor } from '@/utils/money';

export interface LimitRingProps {
  label: string;
  spent: number;
  remaining: number | null;
  size?: number;
}

function LimitRingImpl({ label, spent, remaining, size = 116 }: LimitRingProps) {
  const theme = useTheme();

  const unlimited = remaining === null;
  const total = unlimited ? 0 : spent + remaining;
  const percent = unlimited || total === 0 ? 0 : Math.min(100, Math.round((spent * 100) / total));

  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (circumference * percent) / 100;

  const tone =
    percent >= 90 ? theme.colors.danger : percent >= 70 ? theme.colors.warning : theme.colors.accent;

  return (
    <View style={styles.container} accessibilityLabel={`${label}: ${unlimited ? 'no limit' : `${percent} percent used`}`}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.colors.surfaceAlt}
            strokeWidth={stroke}
            fill="none"
          />
          {!unlimited && percent > 0 ? (
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={tone}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference - dash}`}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              fill="none"
            />
          ) : null}
        </Svg>

        <View style={styles.centre}>
          {unlimited ? (
            <AppText variant="label" tone="muted" center>
              No limit
            </AppText>
          ) : (
            <>
              <AppText variant="titleLg" numeric>
                {percent}%
              </AppText>
              <AppText variant="caption" tone="muted">
                used
              </AppText>
            </>
          )}
        </View>
      </View>

      <View style={styles.caption}>
        <AppText variant="label">{label}</AppText>
        <AppText variant="captionLg" tone="muted" numeric center>
          {unlimited
            ? `${formatMinor(spent, 'NGN')} spent`
            : `${formatMinor(remaining, 'NGN')} left`}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  centre: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    alignItems: 'center',
    gap: 3,
  },
});

export const LimitRing = memo(LimitRingImpl);
