import { createContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { resolveTheme, type ResolvedTheme, type ThemeMode } from './resolveTheme';
import { tokens, type Tokens } from './tokens';

export type ThemeContextValue = {
  tokens: Tokens;
  resolved: ResolvedTheme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = { children: ReactNode };

export function ThemeProvider({ children }: ThemeProviderProps): React.JSX.Element {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const resolved = resolveTheme(mode, systemScheme);

  const value = useMemo<ThemeContextValue>(
    () => ({ tokens: tokens[resolved], resolved, mode, setMode }),
    [resolved, mode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
