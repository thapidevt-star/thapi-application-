import { memo, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { styles } from './screen.styles';
import { CONTENT_MAX_WIDTH } from './screenMetrics';

export interface ScreenProps {
  children: ReactNode;
  edges?: { top?: boolean; bottom?: boolean };
  style?: ViewStyle;
  background?: 'bg' | 'surface';
  maxContentWidth?: number | null;
}

function ScreenImpl({ children, edges, style, background = 'bg', maxContentWidth = CONTENT_MAX_WIDTH }: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: background === 'bg' ? theme.colors.bg : theme.colors.surface,
          paddingTop: edges?.top === false ? 0 : insets.top,
          paddingBottom: edges?.bottom ? insets.bottom : 0,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        style,
      ]}
    >
      <View style={[styles.content, { maxWidth: maxContentWidth ?? undefined }]}>
        {children}
      </View>
    </View>
  );
}

export const Screen = memo(ScreenImpl);
