import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function Podesavanja() {
  const theme = useTheme();
  const { korisnik, odjava } = useAuth();
  if (!korisnik) return null;

  function obrisiNalog() {
    Alert.alert('Brisanje naloga', 'Nalog i svi podaci biće trajno obrisani. Ovo se ne može vratiti.', [
      { text: 'Odustani', style: 'cancel' },
      {
        text: 'Obriši',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.obrisiNalog(korisnik!.id);
            await odjava();
          } catch (e) {
            Alert.alert('Greška', e instanceof Error ? e.message : 'Nalog nije obrisan.');
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <View style={styles.vrh}>
        <IconButton icon="chevron-back" label="Nazad" onPress={() => router.back()} />
        <AppText variant="label" color="accent">
          GlajbMe / Podešavanja
        </AppText>
      </View>
      <AppText variant="display" style={styles.naslov}>
        Podešavanja
      </AppText>

      <View style={[styles.profil, { backgroundColor: theme.soft }]}>
        <Avatar naziv={korisnik.naziv} slika={korisnik.slika} size={64} />
        <View style={styles.flex}>
          <AppText variant="heading">{korisnik.naziv}</AppText>
          <AppText variant="small" color="textMuted">
            {korisnik.email}
          </AppText>
          {korisnik.telefon ? (
            <AppText variant="small" color="textMuted">
              {korisnik.telefon}
            </AppText>
          ) : null}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/slika')}
        style={[styles.red, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Ionicons name="image-outline" size={22} color={theme.text} />
        <AppText variant="bodyBold" style={styles.flex}>
          Promeni sliku
        </AppText>
        <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
      </Pressable>

      <View style={styles.dno}>
        <Button title="Odjavi se" variant="primary" onPress={() => void odjava()} />
        <Button title="Obriši nalog" variant="dangerSoft" onPress={obrisiNalog} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  vrh: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  naslov: { marginTop: 18, marginBottom: 18 },
  profil: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: Radius.lg, marginBottom: 14 },
  red: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  dno: { marginTop: 'auto', paddingTop: 32, gap: 10 },
});
