import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { useAppFonts } from '@/shared/fonts';
import { ThemeProvider, useTheme } from '@/shared/theme';

SplashScreen.preventAutoHideAsync();

function Root(): React.JSX.Element {
  const { resolved } = useTheme();
  return (
    <NavigationThemeProvider value={resolved === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Details and Booking (Tasks 4-5) are added here, so they cover the tab bar. */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </NavigationThemeProvider>
  );
}

export default function RootLayout(): React.JSX.Element | null {
  const fontsReady = useAppFonts();
  useEffect(() => {
    if (fontsReady) void SplashScreen.hideAsync();
  }, [fontsReady]);
  if (!fontsReady) return null;

  return (
    <ThemeProvider>
      <Root />
    </ThemeProvider>
  );
}
