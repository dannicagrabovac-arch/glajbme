import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/lib/auth';

SplashScreen.preventAutoHideAsync();

function Root() {
  const { ucitavanje } = useAuth();
  // Lato 2.0 (assets/fonts): ima slova dj-sa-crticom, č, Č i druga slova koja stariji Lato iz Google Fonts-a nema,
  // pa se vise ne crtaju drugim (sistemskim) fontom. Imena ostaju ista, vidi constants/theme.ts
  const [fontoviUcitani] = useFonts({
    Lato_400Regular: require('../../assets/fonts/Lato2_400Regular.ttf'),
    Lato_700Bold: require('../../assets/fonts/Lato2_700Bold.ttf'),
    Lato_900Black: require('../../assets/fonts/Lato2_900Black.ttf'),
  });
  const spremno = fontoviUcitani && !ucitavanje;

  useEffect(() => {
    if (spremno) SplashScreen.hideAsync();
  }, [spremno]);

  if (!spremno) return null;
  return <Stack screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 250 }} />;
}

export default function RootLayout() {
  const dark = useColorScheme() === 'dark';
  const colors = dark ? Colors.dark : Colors.light;
  const base = dark ? DarkTheme : DefaultTheme;

  return (
    <SafeAreaProvider>
      <ThemeProvider
        value={{
          ...base,
          colors: { ...base.colors, background: colors.background, card: colors.background, text: colors.text },
        }}>
        <AuthProvider>
          <StatusBar style={dark ? 'light' : 'dark'} />
          <Root />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
