import { useColorScheme } from 'react-native';

import { themes, type ColorScheme, type Theme } from '@/constants/theme';
import { resolveScheme, useThemeStore } from '@/store/theme';

export function useTheme(): Theme {
  const preference = useThemeStore((state) => state.preference);
  const systemScheme: ColorScheme = useColorScheme() === 'light' ? 'light' : 'dark';
  return themes[resolveScheme(preference, systemScheme)];
}

export function useColorSchemeResolved(): ColorScheme {
  return useTheme().scheme;
}
