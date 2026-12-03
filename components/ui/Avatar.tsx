import { memo, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';

import { AppText } from './Text';
import { useTheme } from '@/hooks/useTheme';
import { initials } from '@/utils/mask';

export interface AvatarProps {
  size?: number;
  firstName?: string;
  lastName?: string;
  name?: string;
  uri?: string | null;
  source?: number;
  icon?: (props: { color: string; size: number }) => ReactNode;
  tone?: 'surfaceAlt' | 'accent';
  style?: ViewStyle;
}

function AvatarImpl({
  size = 48,
  firstName,
  lastName,
  name,
  uri,
  source,
  icon,
  tone = 'surfaceAlt',
  style,
}: AvatarProps) {
  const theme = useTheme();

  const background = tone === 'accent' ? theme.colors.accent : theme.colors.surfaceAlt;
  const content = tone === 'accent' ? theme.colors.onAccent : theme.colors.textMuted;

  const [first, last] = name ? name.trim().split(/\s+/) : [firstName, lastName];

  const image = source ?? (uri ? { uri } : undefined);

  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background,
        },
        style,
      ]}
    >
      {image ? (
        <Image
          source={image}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          cachePolicy="memory-disk"
          contentFit={source ? 'contain' : 'cover'}
          transition={source ? 0 : 160}
          accessibilityIgnoresInvertColors
        />
      ) : icon ? (
        icon({ color: content, size: Math.round(size * 0.42) })
      ) : (
        <AppText
          variant={size >= 44 ? 'bodyMedium' : 'caption'}
          style={{ color: content }}
        >
          {initials(first, last)}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

export const Avatar = memo(AvatarImpl);
