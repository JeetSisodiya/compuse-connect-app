import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import { useMemo } from 'react';

import { useTheme } from '@/context/ThemeContext';

export function NavigationThemeBridge({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTheme();
  const navTheme = useMemo(
    () => ({
      ...(t.scheme === 'dark' ? DarkTheme : DefaultTheme),
      colors: {
        ...(t.scheme === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
        primary: t.primary,
        background: t.background,
        card: t.card,
        text: t.text,
        border: t.border,
        notification: t.primary,
      },
    }),
    [t],
  );

  return (
    <NavigationThemeProvider value={navTheme}>
      {children}
    </NavigationThemeProvider>
  );
}
