import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertTriangle, Check, Info, XCircle } from 'lucide-react-native';

import { AppText } from './Text';
import { Touchable } from './Pressable';
import { useTheme } from '@/hooks/useTheme';
import { useUiStore, type ToastTone } from '@/store/ui';

export function ToastHost() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const toast = useUiStore((state) => state.toast);
  const dismiss = useUiStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismiss, toast.duration);
    return () => clearTimeout(timer);
  }, [dismiss, toast]);

  if (!toast) return null;

  const accent: Record<ToastTone, string> = {
    neutral: theme.colors.text,
    success: theme.colors.accent,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
  };

  const Glyph =
    toast.tone === 'success'
      ? Check
      : toast.tone === 'warning'
        ? AlertTriangle
        : toast.tone === 'danger'
          ? XCircle
          : Info;

  return (
    <Animated.View
      pointerEvents="box-none"
      entering={reduceMotion ? undefined : FadeInDown.duration(220)}
      exiting={reduceMotion ? undefined : FadeOutUp.duration(180)}
      style={[styles.host, { top: insets.top + 8 }]}
    >
      <Touchable
        onPress={dismiss}
        haptic="none"
        pressScale={0.98}
        accessibilityRole="alert"
        accessibilityLabel={toast.message}
        style={[
          styles.toast,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <Glyph size={16} strokeWidth={1.5} color={accent[toast.tone]} />
        <AppText variant="label" style={styles.message} numberOfLines={3}>
          {toast.message}
        </AppText>
      </Touchable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 100,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  message: {
    flex: 1,
  },
});
