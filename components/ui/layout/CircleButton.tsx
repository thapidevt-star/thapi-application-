import { memo, type ReactNode } from 'react';
import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';

export interface CircleButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
  children: ReactNode;
  size?: number;
  tone?: 'surfaceAlt' | 'accent';
}

function CircleButtonImpl({
  onPress,
  accessibilityLabel,
  children,
  size = 40,
  tone = 'surfaceAlt',
}: CircleButtonProps) {
  const theme = useTheme();
  return (
    <Touchable
      onPress={onPress}
      pressScale={0.9}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tone === 'accent' ? theme.colors.accent : theme.colors.surfaceAlt,
      }}
    >
      {children}
    </Touchable>
  );
}

export const CircleButton = memo(CircleButtonImpl);
