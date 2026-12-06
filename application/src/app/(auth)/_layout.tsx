import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/lib/auth';

export default function AuthGroupLayout() {
  const { korisnik } = useAuth();
  if (korisnik) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', animationDuration: 280, gestureEnabled: true }} />;
}
