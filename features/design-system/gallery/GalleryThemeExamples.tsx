import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { Segmented } from '@/components/ui/Chip';
import { styles } from './KitchenSink.styles';
import { GallerySection } from './GallerySection';
import type { Theme } from '@/constants/theme';
import type { ThemePreference } from '@/store/theme';

type GalleryThemeExamplesProps = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

export function GalleryThemeExamples({ preference, setPreference, theme }: GalleryThemeExamplesProps) {
  return (
    <>
      <GallerySection title="Theme">
        <Segmented
          options={[
            { value: 'system' as const, label: 'System' },
            { value: 'light' as const, label: 'Light' },
            { value: 'dark' as const, label: 'Dark' },
          ]}
          value={preference}
          onChange={setPreference}
        />
        <AppText variant="captionLg" tone="muted" style={styles.gap}>
          Rendering the {theme.scheme} palette.
        </AppText>
      </GallerySection>

      <GallerySection title="Palette">
        <View style={styles.swatches}>
          {(
            [
              ['bg', theme.colors.bg],
              ['surface', theme.colors.surface],
              ['surfaceAlt', theme.colors.surfaceAlt],
              ['border', theme.colors.border],
              ['accent', theme.colors.accent],
              ['accentDeep', theme.colors.accentDeep],
              ['warning', theme.colors.warning],
              ['danger', theme.colors.danger],
            ] as const
          ).map(([name, value]) => (
            <View key={name} style={styles.swatch}>
              <View
                style={[
                  styles.swatchChip,
                  { backgroundColor: value, borderColor: theme.colors.border },
                ]}
              />
              <AppText variant="caption" tone="muted">
                {name}
              </AppText>
            </View>
          ))}
        </View>
      </GallerySection>

      <GallerySection title="Type">
        <AppText variant="displayLg">Display 40</AppText>
        <AppText variant="titleLg">Page title {theme.type.titleLg.fontSize}</AppText>
        <AppText variant="title">Section title {theme.type.title.fontSize}</AppText>
        <AppText variant="bodyLg">Body large 17</AppText>
        <AppText variant="body">Body {theme.type.body.fontSize}</AppText>
        <AppText variant="label" tone="muted">
          Label 13 muted
        </AppText>
        <AppText variant="caption" tone="muted" uppercase>
          Caption 11 uppercase
        </AppText>
        <AppText variant="titleLg" numeric>
          ₦1,234,567.89
        </AppText>
      </GallerySection>
    </>
  );
}
