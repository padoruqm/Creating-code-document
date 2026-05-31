import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';
import { Colors } from '@/constants/theme';

export function getPaperTheme(scheme: 'light' | 'dark'): MD3Theme {
  const palette = Colors[scheme];
  const base = scheme === 'dark' ? MD3DarkTheme : MD3LightTheme;

  return {
    ...base,
    roundness: 12,
    colors: {
      ...base.colors,
      primary: palette.primary,
      secondary: palette.accent,
      background: palette.background,
      surface: palette.surface,
      surfaceVariant: palette.card,
      error: palette.error,
      onPrimary: '#FFFFFF',
      onSecondary: '#FFFFFF',
      onBackground: palette.text,
      onSurface: palette.text,
      onSurfaceVariant: palette.textMuted,
      outline: palette.border,
      outlineVariant: palette.border,
    },
  };
}
