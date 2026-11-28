import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { AppTheme, darkTheme, lightTheme } from '@/theme/theme';

import { persistentStorage } from '@/lib/persistentStorage';

const ThemeContext = createContext<AppTheme & { override: 'light'|'dark'|'system', setOverride: (v:'light'|'dark'|'system')=>void }>({
  ...lightTheme,
  override: 'system',
  setOverride: () => {},
});

export function ThemeContextProvider({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();
  const [override, setOverrideState] = React.useState<'light'|'dark'|'system'>('system');

  React.useEffect(() => {
    persistentStorage.getItem('theme_override').then((val) => {
      if (val === 'light' || val === 'dark' || val === 'system') {
        setOverrideState(val);
      }
    });
  }, []);

  const setOverride = React.useCallback((val: 'light'|'dark'|'system') => {
    setOverrideState(val);
    persistentStorage.setItem('theme_override', val);
  }, []);

  const theme = useMemo(() => {
    let active = colorScheme;
    if (override !== 'system') active = override;
    return active === 'dark' ? darkTheme : lightTheme;
  }, [colorScheme, override]);

  const value = useMemo(() => ({
    ...theme,
    override,
    setOverride
  }), [theme, override, setOverride]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
