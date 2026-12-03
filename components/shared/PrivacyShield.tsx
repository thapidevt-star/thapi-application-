import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';

import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import { useUiStore } from '@/store/ui';

export function PrivacyShield() {
  const theme = useTheme();
  const active = useUiStore((state) => state.privacyShield);

  if (!active) return null;

  return (
    <View style={styles.container} pointerEvents="none" accessibilityElementsHidden>
      <BlurView
        intensity={60}
        tint={theme.scheme === 'dark' ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.overlay, { backgroundColor: theme.colors.bg }]} />
      <View style={styles.mark}>
        <AppText variant="titleLg">Thapi</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    opacity: 0.82,
  },
  mark: {
    alignItems: 'center',
  },
});
