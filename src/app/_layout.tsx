import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { useAppFonts } from '@/shared/fonts';
import { ThemeProvider, useTheme } from '@/shared/theme';

SplashScreen.preventAutoHideAsync();

function Root(): React.JSX.Element {
  const { resolved } = useTheme();
  return (
    <NavigationThemeProvider value={resolved === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <AppTabs />
    </NavigationThemeProvider>
  );
}

export default function RootLayout(): React.JSX.Element | null {
  const fontsReady = useAppFonts();
  if (!fontsReady) return null;

  return (
    <ThemeProvider>
      <Root />
    </ThemeProvider>
  );
}
