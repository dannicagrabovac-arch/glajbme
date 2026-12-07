import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AuthLayout } from '@/components/AuthLayout';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Brand } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';

export default function ProfilnaSlika() {
  const { nacrt, postaviNacrt } = useAuth();
  const theme = useTheme();

  // Direktan ulazak bez prethodnih koraka vraca na pocetak registracije
  if (!nacrt.lozinka) return <Redirect href="/registracija" />;
  const slika = nacrt.slika ?? null;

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
    if (rezultat.canceled) return;
    const a = rezultat.assets[0];
    if (!a.base64) {
      Alert.alert('Greška', 'Slika nije učitana. Pokušaj ponovo.');
      return;
    }
    postaviNacrt({ slika: { uri: a.uri, base64: a.base64, mime: a.mimeType ?? 'image/jpeg' } });
  }

  function dalje() {
    router.push('/telefon');
  }

  function preskoci() {
    postaviNacrt({ slika: null });
    router.push('/telefon');
  }

  return (
    <AuthLayout
      nazad
      korak={3}
      naslov="Dodaj profilnu sliku"
      opis="Tvoja slika pomaže volonterima i trkačima da te prepoznaju. Možeš je dodati i kasnije.">
      <View style={[styles.pregled, { backgroundColor: theme.soft }]}>
        <LinearGradient
          colors={[Brand.blue, Brand.green]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.prsten}>
          <View style={[styles.okvir, { backgroundColor: theme.card }]}>
            <Animated.View key={slika?.uri ?? 'prazno'} entering={FadeIn.duration(300)}>
              <Avatar naziv={nacrt.naziv ?? ''} uri={slika?.uri} size={120} />
            </Animated.View>
          </View>
        </LinearGradient>
        <View style={[styles.status, { backgroundColor: theme.card }]}>
          <Ionicons
            name={slika ? 'checkmark-circle' : 'image-outline'}
            size={14}
            color={slika ? theme.success : theme.accent}
          />
          <AppText variant="label" color={slika ? 'text' : 'accent'}>
            {slika ? 'Izabrana fotografija' : 'Još nema fotografije'}
          </AppText>
        </View>
      </View>

      <Button
        title={slika ? 'Izaberi drugu fotografiju' : 'Izaberi fotografiju'}
        variant="soft"
        onPress={izaberi}
        icon={<Ionicons name="images-outline" size={20} color={theme.text} />}
      />
      {slika ? <Button title="Nastavi dalje" variant="gradient" onPress={dalje} /> : null}
      <Button title="Preskoči za sada" variant={slika ? 'soft' : 'primary'} onPress={preskoci} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  pregled: { alignItems: 'center', gap: 12, padding: 24, borderRadius: 28 },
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
});
