import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Radius } from '@/constants/theme';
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

      <View style={[styles.pregled, { backgroundColor: theme.soft }]}>
        <Avatar naziv={korisnik.naziv} slika={korisnik.slika} uri={izabrana?.uri} size={120} />
        <AppText variant="heading">Pregled profilne slike</AppText>
        <AppText variant="small" color="textMuted">
          {izabrana ? 'Izabrana fotografija' : 'Trenutna fotografija'}
        </AppText>
      </View>

      <View style={styles.dugmad}>
        <Button title="Izaberi fotografiju" variant="soft" onPress={izaberi} />
        <Button title="Sačuvaj sliku" variant="primary" onPress={sacuvaj} disabled={!izabrana} loading={salje} />
        <Button title="Otkaži" variant="soft" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  vrh: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  naslov: { marginTop: 18, marginBottom: 18 },
  pregled: { alignItems: 'center', gap: 6, padding: 24, borderRadius: Radius.xl },
  dugmad: { gap: 10, marginTop: 14 },
});
