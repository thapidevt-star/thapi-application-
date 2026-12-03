import { palettes, heroPalette } from './theme/palettes';
import type { ColorScheme, Palette } from './theme/palettes';
import { spacing, radius, fonts, tabularNums, type } from './theme/tokens';

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  hero: typeof heroPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  type: typeof type;
  fonts: typeof fonts;
  tabularNums: typeof tabularNums;
}

export function buildTheme(scheme: ColorScheme): Theme {
  return {
    scheme,
    colors: palettes[scheme],
    hero: heroPalette,
    spacing,
    radius,
    type,
    fonts,
    tabularNums,
  };
}

export const themes: Record<ColorScheme, Theme> = {
  light: buildTheme('light'),
  dark: buildTheme('dark'),
};

export { palettes, heroPalette } from './theme/palettes';
export type { ColorScheme, Palette } from './theme/palettes';
export { spacing, radius, fonts, tabularNums, type } from './theme/tokens';
