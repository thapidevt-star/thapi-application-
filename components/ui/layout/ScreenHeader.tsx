import { memo, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';
import { styles } from './screen.styles';

export interface ScreenHeaderProps {
  title?: string;
  eyebrow?: string;
  titleContent?: ReactNode;
  onBack?: () => void;
  right?: ReactNode;
  centered?: boolean;
  style?: ViewStyle;
}

function ScreenHeaderImpl({ title, eyebrow, titleContent, onBack, right, centered = false, style }: ScreenHeaderProps) {
  const theme = useTheme();
  const router = useRouter();

  const handleBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));

  return (
    <View style={[styles.header, style]}>
      <Touchable
        onPress={handleBack}
        pressScale={0.92}
        accessibilityLabel="Go back"
        style={[
          styles.circleButton,
          { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill },
        ]}
      >
        <ChevronLeft size={20} strokeWidth={1.5} color={theme.colors.text} />
      </Touchable>

      <View style={[styles.headerTitle, centered ? styles.headerTitleCentered : null]}>
        {titleContent ?? (
          <>
            {eyebrow ? (
              <AppText variant="caption" tone="muted" uppercase>{eyebrow}</AppText>
            ) : null}
            {title ? (
              <AppText variant="title" numberOfLines={1} center={centered}>{title}</AppText>
            ) : null}
          </>
        )}
      </View>

      <View style={styles.headerRight}>{right ?? <View style={styles.circleButton} />}</View>
    </View>
  );
}

export const ScreenHeader = memo(ScreenHeaderImpl);
