import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Brand, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function PromenaSlike() {
  const theme = useTheme();
  const { korisnik, osveziKorisnika } = useAuth();
  const [izabrana, setIzabrana] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [salje, setSalje] = useState(false);
  if (!korisnik) return null;

  async function izaberi() {
    const dozvola = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!dozvola.granted) {
      Alert.alert('Nema dozvole', 'Dozvoli pristup fotografijama u podešavanjima telefona.');
      return;
    }
    const rezultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    if (!rezultat.canceled) setIzabrana(rezultat.assets[0]);
  }

  async function sacuvaj() {
    if (!izabrana?.base64) return;
    setSalje(true);
    try {
      osveziKorisnika(await api.promeniSliku(izabrana.base64, izabrana.mimeType ?? 'image/jpeg'));
      router.back();
    } catch (e) {
      Alert.alert('Greška', e instanceof Error ? e.message : 'Slika nije sačuvana.');
      setSalje(false);
    }
  }

  return (
    <Screen>
      <View style={styles.vrh}>
        <IconButton icon="chevron-back" label="Nazad" onPress={() => router.back()} />
        <AppText variant="label" color="accent">
          GlajbMe / Profil
        </AppText>
      </View>
      <AppText variant="display" style={styles.naslov}>
        Promena slike
      </AppText>

      <Animated.View entering={FadeInDown.delay(80).duration(420)} style={[styles.pregled, { backgroundColor: theme.soft }]}>
        <View style={[styles.krug, styles.krugGore, { backgroundColor: theme.tint }]} />
        <View style={[styles.krug, styles.krugDole, { backgroundColor: theme.success }]} />
        <LinearGradient
          colors={[Brand.blue, Brand.green]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.prsten}>
          <Animated.View
            key={izabrana?.uri ?? 'trenutna'}
            entering={FadeIn.duration(300)}
            style={[styles.okvir, { backgroundColor: theme.card }]}>
            <Avatar naziv={korisnik.naziv} slika={korisnik.slika} uri={izabrana?.uri} size={132} />
          </Animated.View>
        </LinearGradient>
        <AppText variant="heading">Pregled profilne slike</AppText>
        <View style={[styles.status, { backgroundColor: theme.card }]}>
          <Ionicons
            name={izabrana ? 'checkmark-circle' : 'image-outline'}
            size={14}
            color={izabrana ? theme.success : theme.accent}
          />
          <AppText variant="label" color={izabrana ? 'text' : 'accent'}>
            {izabrana ? 'Izabrana fotografija' : 'Trenutna fotografija'}
          </AppText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(220).duration(420)} style={styles.dugmad}>
        <Button
          title="Izaberi fotografiju"
          variant="soft"
          onPress={izaberi}
          icon={<Ionicons name="images-outline" size={20} color={theme.text} />}
        />
        <Button title="Sačuvaj sliku" variant="gradient" onPress={sacuvaj} disabled={!izabrana} loading={salje} />
        <Button title="Otkaži" variant="soft" onPress={() => router.back()} />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  vrh: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  naslov: { marginTop: 18, marginBottom: 18 },
  pregled: { alignItems: 'center', gap: 10, padding: 28, borderRadius: Radius.xl, overflow: 'hidden' },
  krug: { position: 'absolute', borderRadius: 999, opacity: 0.16 },
  krugGore: { width: 180, height: 180, top: -70, left: -60 },
  krugDole: { width: 140, height: 140, bottom: -50, right: -40 },
  prsten: { padding: 4, borderRadius: 999 },
  okvir: { padding: 4, borderRadius: 999 },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dugmad: { gap: 10, marginTop: 14 },
});
