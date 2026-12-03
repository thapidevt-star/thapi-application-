import { memo } from 'react';
import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';
import { styles } from './pinPad.styles';

interface PinKeyProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  compact?: boolean;
  muted?: boolean;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
}

export const PinKey = memo(function PinKey({
  label,
  onPress,
  disabled,
  compact,
  muted,
  icon,
  accessibilityLabel,
}: PinKeyProps) {
  const theme = useTheme();
  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      haptic="none"
      pressScale={0.9}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.key,
        compact && styles.compactKey,
        {
          backgroundColor: icon ? 'transparent' : theme.colors.surfaceAlt,
          borderRadius: theme.radius.pill,
          opacity: muted ? 0.35 : 1,
        },
      ]}
    >
      {icon ?? (
        <AppText variant="titleLg" numeric>
          {label}
        </AppText>
      )}
    </Touchable>
  );
});
