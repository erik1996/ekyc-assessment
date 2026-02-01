/**
 * Navigation theme - React Navigation theme configuration
 */

import type { Theme as NavigationTheme } from '@react-navigation/native';
import { getColors } from '../theme/colors';
import type { Theme } from '../types';

/**
 * Create navigation theme based on app theme
 */
export function createNavigationTheme(theme: Theme): NavigationTheme {
  const colors = getColors(theme);

  return {
    dark: theme === 'dark',
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      notification: colors.error,
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: '400',
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500',
      },
      bold: {
        fontFamily: 'System',
        fontWeight: '700',
      },
      heavy: {
        fontFamily: 'System',
        fontWeight: '800',
      },
    },
  };
}
