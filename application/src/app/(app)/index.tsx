import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Brand, MaxContentWidth, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api, type Dogadjaj } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { slikaUrl } from '@/lib/config';
import { duzinaRute, formatDatum, formatKm } from '@/lib/geo';

const MESECI_KRATKO = ['JAN', 'FEB', 'MAR', 'APR', 'MAJ', 'JUN', 'JUL', 'AVG', 'SEP', 'OKT', 'NOV', 'DEC'];

function DogadjajKartica({ dogadjaj, index }: { dogadjaj: Dogadjaj; index: number }) {
  const theme = useTheme();
  const slika = slikaUrl(dogadjaj.slika);
  const datum = new Date(dogadjaj.datum);
  const km = duzinaRute(dogadjaj.ruta) / 1000;
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 70 + 120).duration(420)}>
    <PressableScale
      scale={0.975}
      accessibilityRole="button"
      accessibilityLabel={`${dogadjaj.naziv}, ${formatDatum(dogadjaj.datum)}`}
      onPress={() => router.push({ pathname: '/dogadjaj/[id]', params: { id: String(dogadjaj.id) } })}
      style={[styles.kartica, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <View style={styles.naslovnaSlika}>
        {slika ? (
          <Image source={{ uri: slika }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
        ) : (
          <LinearGradient
            colors={[Brand.navy, Brand.blue, Brand.green]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}>
            <Ionicons name="trail-sign" size={120} color="rgba(255,255,255,0.14)" style={styles.pozadinskaIkona} />
          </LinearGradient>
        )}
        <LinearGradient colors={['rgba(1,22,39,0)', 'rgba(1,22,39,0.55)']} style={styles.zasenjenje} />

        <View style={styles.datumOznaka}>
          <AppText variant="title" style={{ color: Brand.ink, lineHeight: 26 }}>
            {datum.getDate()}
          </AppText>
          <AppText variant="label" style={{ color: Brand.navy }}>
            {MESECI_KRATKO[datum.getMonth()]}
          </AppText>
        </View>
      </View>

      <View style={styles.tekstKartice}>
        <View style={styles.naslovRed}>
          <AppText variant="heading" numberOfLines={2} style={styles.flex}>
            {dogadjaj.naziv}
          </AppText>
          <View style={[styles.strelica, { backgroundColor: theme.primary }]}>
            <Ionicons name="arrow-forward" size={18} color={theme.onPrimary} />
          </View>
        </View>
        <View style={styles.meta}>
          <View style={[styles.cip, { backgroundColor: theme.soft }]}>
            <Ionicons name="calendar-outline" size={14} color={theme.accent} />
            <AppText variant="smallBold">{formatDatum(dogadjaj.datum)}</AppText>
          </View>
          {km > 0 ? (
            <View style={[styles.cip, { backgroundColor: theme.soft }]}>
              <Ionicons name="navigate-outline" size={14} color={theme.accent} />
              <AppText variant="smallBold">{formatKm(km)} km</AppText>
            </View>
          ) : null}
        </View>
      </View>
    </PressableScale>
    </Animated.View>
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
      setGreska(e instanceof Error ? e.message : 'Dogadjaji nisu učitani.');
    }
  }, []);

  useEffect(() => {
    let otkazano = false;
    api
      .dogadjaji()
      .then((lista) => !otkazano && setDogadjaji(lista))
      .catch((e) => !otkazano && setGreska(e instanceof Error ? e.message : 'Dogadjaji nisu učitani.'));
    return () => {
      otkazano = true;
    };
  }, []);

  if (!korisnik) return null;
  const uloga = korisnik.uloga === 'VOLONTER' ? 'Volonter' : 'Trkač';

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={[styles.zaglavlje, { backgroundColor: theme.soft, paddingTop: insets.top + 12 }]}>
        <View style={[styles.krug, styles.krugGore, { backgroundColor: theme.tint }]} />
        <View style={[styles.krug, styles.krugDole, { backgroundColor: theme.success }]} />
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
          <Animated.View entering={FadeIn.duration(500)} style={styles.profil}>
            <Animated.View entering={FadeIn.delay(100).duration(450)} style={[styles.avatarOkvir, { backgroundColor: theme.card }]}>
              <Avatar naziv={korisnik.naziv} slika={korisnik.slika} size={88} />
            </Animated.View>
            <AppText variant="title" style={styles.centar}>
              {korisnik.naziv}
            </AppText>
            <View style={[styles.uloga, { backgroundColor: theme.card }]}>
              <Ionicons
                name={korisnik.uloga === 'VOLONTER' ? 'heart' : 'walk'}
                size={14}
                color={theme.accent}
              />
              <AppText variant="label" color="accent">
                {uloga}
              </AppText>
            </View>
          </Animated.View>
        </View>
      </View>

      <View style={[styles.sadrzaj, styles.sirina]}>
        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.naslov}>
          <View style={styles.naslovRed}>
            <AppText variant="display">Dogadjaji</AppText>
            {dogadjaji && dogadjaji.length > 0 ? (
              <View style={[styles.brojac, { backgroundColor: theme.primary }]}>
                <AppText variant="smallBold" style={{ color: theme.onPrimary }}>
                  {dogadjaji.length}
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="body" color="textMuted">
            {korisnik.uloga === 'VOLONTER'
              ? 'Izaberi trku na kojoj pomažeš.'
              : 'Izaberi trku koju želiš da pratiš.'}
          </AppText>
        </Animated.View>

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
              renderItem={({ item, index }) => <DogadjajKartica dogadjaj={item} index={index} />}
              contentContainerStyle={styles.listaSadrzaj}
              ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
              showsVerticalScrollIndicator={false}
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
                <View style={styles.prazno}>
                  <Ionicons name="calendar-clear-outline" size={44} color={theme.textMuted} />
                  <AppText variant="body" color="textMuted" style={styles.tekstSredina}>
                    Trenutno nema dogadjaja.
                  </AppText>
                </View>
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
    overflow: 'hidden',
  },
  krug: { position: 'absolute', borderRadius: 999, opacity: 0.16 },
  krugGore: { width: 220, height: 220, top: -90, left: -70 },
  krugDole: { width: 160, height: 160, bottom: -60, right: -40 },
  podesavanja: { alignItems: 'flex-end', paddingHorizontal: 22 },
  profil: { alignItems: 'center', gap: 6, marginTop: -12 },
  avatarOkvir: { padding: 4, borderRadius: 999 },
  uloga: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  centar: { alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  sadrzaj: { flex: 1, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 16, gap: 14 },
  naslov: { gap: 2 },
  naslovRed: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brojac: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lista: { flex: 1, borderRadius: Radius.xl, overflow: 'hidden' },
  listaSadrzaj: { padding: 14, flexGrow: 1 },
  kartica: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#011627',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  naslovnaSlika: { height: 120 },
  pozadinskaIkona: { position: 'absolute', right: -10, bottom: -20 },
  zasenjenje: { ...StyleSheet.absoluteFill },
  datumOznaka: {
    position: 'absolute',
    top: 12,
    left: 12,
    alignItems: 'center',
    minWidth: 52,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  tekstKartice: { padding: 14, gap: 10 },
  strelica: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  prazno: { alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, flex: 1 },
  poruka: { padding: 24, gap: 16 },
  tekstSredina: { textAlign: 'center', padding: 24 },
});
