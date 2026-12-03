

export type ColorScheme = 'light' | 'dark';

export interface Palette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  inputSurface: string;
  inputBorder: string;
  text: string;
  textMuted: string;
  accent: string;
  accentDeep: string;
  onAccent: string;
  positive: string;
  negative: string;
  danger: string;
  warning: string;
  scrim: string;
  tabBar: string;
  tabBarBorder: string;
}

const dark: Palette = {
  bg: '#050B0A',
  surface: '#0F1A17',
  surfaceAlt: '#16221E',
  border: '#1E2C27',
  inputSurface: '#141E1B',
  inputBorder: '#2B3A34',
  text: '#F2F7F5',
  textMuted: '#7C8F89',
  accent: '#14D9C4',
  accentDeep: '#0BAF9F',
  onAccent: '#04211D',
  positive: '#14D9C4',
  negative: '#F2F7F5',
  danger: '#FF6B6B',
  warning: '#F5B851',
  scrim: 'rgba(3, 8, 7, 0.72)',
  tabBar: 'rgba(15, 26, 23, 0.86)',
  tabBarBorder: '#1E2C27',
};

const light: Palette = {
  bg: '#F6F6F3',
  surface: '#FFFFFF',
  surfaceAlt: '#EAF0EE',
  border: '#DDE6E3',
  inputSurface: '#FBFCFB',
  inputBorder: '#D6DED9',
  text: '#07100E',
  textMuted: '#63756F',
  accent: '#0FA894',
  accentDeep: '#0B8577',
  onAccent: '#FFFFFF',
  positive: '#0FA894',
  negative: '#07100E',
  danger: '#D64545',
  warning: '#C4841E',
  scrim: 'rgba(7, 16, 14, 0.36)',
  tabBar: 'rgba(255, 255, 255, 0.88)',
  tabBarBorder: '#DDE6E3',
};

export const palettes: Record<ColorScheme, Palette> = { light, dark };

export const heroPalette = {
  walletBg: '#002D23',
  bg: '#0B1613',
  bgDeep: '#050C0A',
  text: '#F2F7F5',
  textMuted: '#7C8F89',
  balanceLabel: '#78958B',
  accent: '#14D9C4',
  accentDeep: '#0BAF9F',
  onAccent: '#04211D',
  surfaceAlt: 'rgba(242, 247, 245, 0.08)',
  border: 'rgba(242, 247, 245, 0.12)',
  warning: '#F5B851',
} as const;
