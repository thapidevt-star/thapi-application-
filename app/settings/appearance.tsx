import { ScrollView, StyleSheet, useColorScheme, View } from 'react-native';
import { Check, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Divider } from '@/components/ui/Card';
import { GUTTER, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';
import { useThemeStore, type ThemePreference } from '@/store/theme';

const OPTIONS: { value: ThemePreference; label: string; hint: string; icon: LucideIcon }[] = [
  {
    value: 'system',
    label: 'System',
    hint: 'Follows your device setting',
    icon: Monitor,
  },
  { value: 'light', label: 'Light', hint: 'Always the light theme', icon: Sun },
  { value: 'dark', label: 'Dark', hint: 'Always the dark theme', icon: Moon },
];

export default function Appearance() {
  const theme = useTheme();
  const systemScheme = useColorScheme();
  const preference = useThemeStore((state) => state.preference);
  const setPreference = useThemeStore((state) => state.setPreference);

  return (
    <Screen>
      <ScreenHeader title="Appearance" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.xl,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {OPTIONS.map((option, index) => {
            const Icon = option.icon;
            const active = option.value === preference;
            return (
              <View key={option.value}>
                {index > 0 ? <Divider /> : null}
                <Touchable
                  onPress={() => setPreference(option.value)}
                  pressScale={0.99}
                  haptic="selection"
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${option.label}. ${option.hint}`}
                  style={styles.row}
                >
                  <View
                    style={[
                      styles.glyph,
                      { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.sm },
                    ]}
                  >
                    <Icon size={18} strokeWidth={1.5} color={theme.colors.text} />
                  </View>
                  <View style={styles.rowBody}>
                    <AppText variant="bodyMedium">{option.label}</AppText>
                    <AppText variant="captionLg" tone="muted">
                      {option.value === 'system'
                        ? `${option.hint} — currently ${systemScheme === 'light' ? 'light' : 'dark'}`
                        : option.hint}
                    </AppText>
                  </View>
                  {active ? <Check size={18} strokeWidth={2} color={theme.colors.accent} /> : null}
                </Touchable>
              </View>
            );
          })}
        </View>

        <AppText variant="captionLg" tone="muted" style={styles.note}>
          Both themes are designed separately rather than one being an inversion of the
          other, so nothing loses contrast when you switch.
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 40,
  },
  card: {
    paddingHorizontal: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
  },
  glyph: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  note: {
    marginTop: 18,
    lineHeight: 18,
  },
});
