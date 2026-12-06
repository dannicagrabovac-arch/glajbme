import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Brand, MaxContentWidth, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api, type Dogadjaj } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { slikaUrl } from '@/lib/config';
import { formatDatum } from '@/lib/geo';

function DogadjajKartica({ dogadjaj }: { dogadjaj: Dogadjaj }) {
  const theme = useTheme();
  const slika = slikaUrl(dogadjaj.slika);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${dogadjaj.naziv}, ${formatDatum(dogadjaj.datum)}`}
      onPress={() => router.push({ pathname: '/dogadjaj/[id]', params: { id: String(dogadjaj.id) } })}
      style={({ pressed }) => [
        styles.kartica,
        { backgroundColor: theme.card, borderColor: theme.cardBorder, opacity: pressed ? 0.8 : 1 },
      ]}>
      <View style={styles.slicica}>
        {slika ? (
          <Image source={{ uri: slika }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <LinearGradient colors={[Brand.blue, Brand.green]} style={[StyleSheet.absoluteFill, styles.centar]}>
            <Ionicons name="flag" size={26} color="#ffffff" />
          </LinearGradient>
        )}
      </View>
      <View style={styles.tekstKartice}>
        <AppText variant="heading" numberOfLines={2}>
          {dogadjaj.naziv}
        </AppText>
        <AppText variant="small" color="textMuted">
          {formatDatum(dogadjaj.datum)}
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={22} color={theme.text} />
    </Pressable>
  );
}

export default function Dogadjaji() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { korisnik } = useAuth();
  const [dogadjaji, setDogadjaji] = useState<Dogadjaj[] | null>(null);
  const [greska, setGreska] = useState('');
  const [osvezava, setOsvezava] = useState(false);

  const ucitaj = useCallback(async () => {
    try {
      const lista = await api.dogadjaji();
      setDogadjaji(lista);
      setGreska('');
    } catch (e) {
      setGreska(e instanceof Error ? e.message : 'Događaji nisu učitani.');
    }
  }, []);

  useEffect(() => {
    let otkazano = false;
    api
      .dogadjaji()
      .then((lista) => !otkazano && setDogadjaji(lista))
      .catch((e) => !otkazano && setGreska(e instanceof Error ? e.message : 'Događaji nisu učitani.'));
    return () => {
      otkazano = true;
    };
  }, []);

  if (!korisnik) return null;
  const uloga = korisnik.uloga === 'VOLONTER' ? 'Volonter' : 'Trkač';

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={[styles.zaglavlje, { backgroundColor: theme.soft, paddingTop: insets.top + 12 }]}>
        <View style={styles.sirina}>
          <View style={styles.podesavanja}>
            <IconButton
              icon="settings-outline"
              label="Podešavanja"
              size={44}
              onPress={() => router.push('/podesavanja')}
              style={{ backgroundColor: theme.card }}
            />
          </View>
          <View style={styles.profil}>
            <Avatar naziv={korisnik.naziv} slika={korisnik.slika} size={88} />
            <AppText variant="title" style={styles.centar}>
              {korisnik.naziv}
            </AppText>
            <AppText variant="bodyBold" color="accent">
              {uloga}
            </AppText>
          </View>
        </View>
      </View>

      <View style={[styles.sadrzaj, styles.sirina]}>
        <View style={styles.naslov}>
          <AppText variant="display">Dogadjaji</AppText>
          <AppText variant="body" color="textMuted">
            {korisnik.uloga === 'VOLONTER'
              ? 'Izaberi trku na kojoj pomažeš.'
              : 'Izaberi trku koju želiš da pratiš.'}
          </AppText>
        </View>

        <View style={[styles.lista, { backgroundColor: theme.soft }]}>
          {dogadjaji === null && !greska ? (
            <View style={styles.centar}>
              <ActivityIndicator color={theme.tint} />
            </View>
          ) : greska ? (
            <View style={[styles.centar, styles.poruka]}>
              <AppText variant="body" color="textMuted" style={styles.tekstSredina}>
                {greska}
              </AppText>
              <Button title="Pokušaj ponovo" variant="primary" onPress={ucitaj} />
            </View>
          ) : (
            <FlatList
              data={dogadjaji ?? []}
              keyExtractor={(d) => String(d.id)}
              renderItem={({ item }) => <DogadjajKartica dogadjaj={item} />}
              contentContainerStyle={styles.listaSadrzaj}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              refreshControl={
                <RefreshControl
                  refreshing={osvezava}
                  tintColor={theme.tint}
                  onRefresh={async () => {
                    setOsvezava(true);
                    await ucitaj();
                    setOsvezava(false);
                  }}
                />
              }
              ListEmptyComponent={
                <AppText variant="body" color="textMuted" style={styles.tekstSredina}>
                  Trenutno nema događaja.
                </AppText>
              }
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sirina: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  zaglavlje: {
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingBottom: 24,
    alignItems: 'center',
  },
  podesavanja: { alignItems: 'flex-end', paddingHorizontal: 22 },
  profil: { alignItems: 'center', gap: 4, marginTop: -12 },
  centar: { alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  sadrzaj: { flex: 1, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 16, gap: 14 },
  naslov: { gap: 2 },
  lista: { flex: 1, borderRadius: Radius.xl, overflow: 'hidden' },
  listaSadrzaj: { padding: 14, flexGrow: 1 },
  kartica: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  slicica: { width: 60, height: 60, borderRadius: Radius.md, overflow: 'hidden' },
  tekstKartice: { flex: 1, gap: 2 },
  poruka: { padding: 24, gap: 16 },
  tekstSredina: { textAlign: 'center', padding: 24 },
});
