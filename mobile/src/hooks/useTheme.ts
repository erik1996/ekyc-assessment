/**
 * Theme hook - provides theme and memoized colors
 */

import { useMemo } from 'react';
import { useThemeStore } from '../stores/themeStore';
import type { ThemeColors } from '../theme/colors';
import { getColors } from '../theme/colors';

/**
 * Hook to access theme and colors
 * @returns { theme, colors } - current theme and memoized colors
 */
export function useTheme(): { theme: 'light' | 'dark'; colors: ThemeColors } {
  const theme = useThemeStore((state) => state.theme);
  const colors = useMemo(() => getColors(theme), [theme]);

  return { theme, colors };
}
