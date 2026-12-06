import {
  Lato_400Regular,
  Lato_700Bold,
  Lato_900Black,
  useFonts,
} from '@expo-google-fonts/lato';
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
  const [fontoviUcitani] = useFonts({ Lato_400Regular, Lato_700Bold, Lato_900Black });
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
