import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { MapHeader } from '@/components/map/MapHeader';
import { RouteMap } from '@/components/map/RouteMap';
import { Sheet } from '@/components/map/Sheet';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Brand, Radius } from '@/constants/theme';
import { usePoll } from '@/hooks/use-poll';
import { usePorukeVolontera } from '@/hooks/use-poruke-volontera';
import { useCetvrtine } from '@/hooks/use-cetvrtine';
import { useRunTracker } from '@/hooks/use-run-tracker';
import { useTheme } from '@/hooks/use-theme';
import { api, type Dogadjaj, type Zahtev } from '@/lib/api';
import { formatKm, formatTempo, formatVreme } from '@/lib/geo';

function Statistika({ vrednost, jedinica, naziv }: { vrednost: string; jedinica: string; naziv: string }) {
  const theme = useTheme();
  return (
    <View style={styles.stat}>
      <View style={styles.statVrednost}>
        <AppText variant="title" style={{ color: theme.onPanel }} numberOfLines={1} adjustsFontSizeToFit>
          {vrednost}
        </AppText>
        <AppText variant="smallBold" style={{ color: theme.onPanelMuted }}>
          {jedinica}
        </AppText>
      </View>
      <AppText variant="small" style={{ color: theme.onPanelMuted }}>
        {naziv}
      </AppText>
    </View>
  );
}

/** Savet na osnovu tempa i proteklog vremena. */
function savet(sekunde: number, brzinaKmh: number | null, imaGps: boolean): string {
  if (!imaGps) return 'Čekamo GPS signal. Izadji na otvoreno da bismo pratili tempo.';
  const minuta = Math.floor(sekunde / 60);
  if (minuta > 0 && minuta % 20 === 0 && sekunde % 60 < 30) return 'Vreme je za vodu. Uzmi gutljaj na sledećem punktu.';
  if (brzinaKmh != null && brzinaKmh > 16) return 'Trčiš brzo. Uspori malo da sačuvaš snagu za kraj.';
  if (brzinaKmh != null && brzinaKmh > 0 && brzinaKmh < 5) return 'Tempo je spor. Skrati korak i ubrzaj kad možeš.';
  return 'Zadrži ritam do sledećeg kilometra.';
}

export function TrkacEkran({ dogadjaj }: { dogadjaj: Dogadjaj }) {
  const theme = useTheme();
  const [gore, setGore] = useState(110);
  const [dole, setDole] = useState(320);
  const [zahtev, setZahtev] = useState<Zahtev | null>(null);
  const [saljeZahtev, setSaljeZahtev] = useState(false);

  const run = useRunTracker(dogadjaj.ruta);
  const imaGps = run.pozicija != null;
  // obavestenje na svaku cetvrtinu staze (tek kad stigne prvi GPS signal)
  useCetvrtine(run.predjenoKm, run.ukupnoKm, run.preostaloKm, imaGps);
  const tempo = run.brzinaKmh != null ? formatTempo(run.brzinaKmh) : null;
  // savet se osvežava na pola minuta, ne svake sekunde
  const kljucVremena = Math.floor(run.sekunde / 30);
  const kljucBrzine = Math.round((run.brzinaKmh ?? 0) / 2);
  const tekstSavet = useMemo(
    () => savet(kljucVremena * 30, kljucBrzine * 2, imaGps),
    [kljucVremena, kljucBrzine, imaGps],
  );

  // Vraca postojeci zahtev (npr. posle ponovnog otvaranja) i prati poruke volontera
  usePoll(
    async () => {
      const moj = await api.mojZahtev(dogadjaj.id);
      setZahtev(moj);
    },
    5000,
  );

  // Dok je zahtev aktivan, osvezavamo lokaciju da volonter vidi gde sam
  const lat = run.pozicija?.lat;
  const lng = run.pozicija?.lng;
  const zahtevId = zahtev?.id;
  usePoll(
    async () => {
      if (zahtevId == null || lat == null || lng == null) return;
      await api.trazimPomoc(dogadjaj.id, lat, lng, run.predjenoKm);
    },
    15000,
    zahtevId != null,
  );

  const zatrazi = useCallback(async () => {
    if (!run.pozicija) {
      Alert.alert(
        'Lokacija nije dostupna',
        run.dozvola === 'odbijena'
          ? 'Dozvoli pristup lokaciji u podešavanjima telefona da bi volonter mogao da te pronadje.'
          : 'Sačekaj GPS signal pa pokušaj ponovo.',
      );
      return;
    }
    setSaljeZahtev(true);
    try {
      setZahtev(await api.trazimPomoc(dogadjaj.id, run.pozicija.lat, run.pozicija.lng, run.predjenoKm));
    } catch (e) {
      Alert.alert('Zahtev nije poslat', e instanceof Error ? e.message : 'Pokušaj ponovo.');
    } finally {
      setSaljeZahtev(false);
    }
  }, [dogadjaj.id, run.pozicija, run.dozvola, run.predjenoKm]);

  const otkazi = useCallback(async () => {
    if (!zahtev) return;
    setSaljeZahtev(true);
    try {
      await api.otkaziZahtev(zahtev.id);
      setZahtev(null);
    } catch (e) {
      Alert.alert('Zahtev nije otkazan', e instanceof Error ? e.message : 'Pokušaj ponovo.');
    } finally {
      setSaljeZahtev(false);
    }
  }, [zahtev]);

  // obavestenje kad volonter odgovori na zahtev
  usePorukeVolontera(zahtev);

  const poslednjaPoruka = zahtev?.poruke[zahtev.poruke.length - 1];

  return (
    <View style={styles.flex}>
      <RouteMap
        ruta={dogadjaj.ruta}
        napredak={run.napredak}
        ja={run.pozicija}
        traziPomoc={!!zahtev}
        gore={gore}
        dole={dole}
      />
      <MapHeader
        natpis="Praćenje trke"
        naslov={dogadjaj.naziv}
        status={run.pauza ? { text: 'Pauza', tone: 'neutral' } : { text: 'Uživo', tone: 'success' }}
        onLayout={setGore}
      />

      <Sheet onLayout={setDole}>
        <View style={[styles.panel, { backgroundColor: theme.panel }]}>
          <View style={styles.vremeRed}>
            <View style={styles.flex}>
              <View style={styles.vreme}>
                <Ionicons name="time-outline" size={22} color={Brand.blue} />
                <AppText variant="display" style={{ color: theme.onPanel }} accessibilityLabel={`Vreme ${formatVreme(run.sekunde)}`}>
                  {formatVreme(run.sekunde)}
                </AppText>
              </View>
              <AppText variant="smallBold" style={{ color: Brand.green }}>
                {tempo ? `${tempo} min/km` : 'Tempo: –'}
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={run.pauza ? 'Nastavi trku' : 'Pauziraj trku'}
              onPress={run.prebaciPauzu}
              style={({ pressed }) => [styles.pauza, { opacity: pressed ? 0.7 : 1 }]}>
              <Ionicons name={run.pauza ? 'play' : 'pause'} size={22} color={Brand.ink} />
            </Pressable>
          </View>

          <View style={styles.statRed}>
            <Statistika vrednost={formatKm(run.predjenoKm)} jedinica="km" naziv="Predjeno" />
            <Statistika vrednost={run.brzinaKmh != null ? formatKm(run.brzinaKmh) : '–'} jedinica="km/h" naziv="Brzina" />
            <Statistika vrednost={formatKm(run.preostaloKm)} jedinica="km" naziv="Preostalo" />
          </View>
        </View>

        {zahtev ? (
          <>
            <View style={[styles.savet, { backgroundColor: theme.dangerSoft }]}>
              <Ionicons name="checkmark" size={20} color={theme.onDangerSoft} />
              <View style={styles.flex}>
                <AppText variant="bodyBold" style={{ color: theme.onDangerSoft }}>
                  Zahtev za pomoć je poslat
                </AppText>
                <AppText variant="small" style={{ color: theme.onDangerSoft }}>
                  {poslednjaPoruka
                    ? `${poslednjaPoruka.autor.naziv}: ${poslednjaPoruka.tekst}`
                    : 'Volonter vidi tvoju lokaciju na mapi.'}
                </AppText>
              </View>
            </View>
            <Button title="Otkaži zahtev" variant="dangerSoft" onPress={otkazi} loading={saljeZahtev} />
          </>
        ) : (
          <>
            <View style={[styles.savet, { backgroundColor: theme.successSoft }]}>
              <Ionicons name="flash-outline" size={20} color={theme.onSuccessSoft} />
              <View style={styles.flex}>
                <AppText variant="bodyBold" style={{ color: theme.onSuccessSoft }}>
                  Savet za tempo
                </AppText>
                <AppText variant="small" style={{ color: theme.onSuccessSoft }}>
                  {tekstSavet}
                </AppText>
              </View>
            </View>
            <Button
              title="Zatraži pomoć"
              variant="danger"
              icon={<Ionicons name="add" size={22} color="#ffffff" />}
              onPress={zatrazi}
              loading={saljeZahtev}
            />
          </>
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: { borderRadius: Radius.lg, padding: 16, gap: 14 },
  vremeRed: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vreme: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pauza: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statRed: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 },
  stat: { flex: 1 },
  statVrednost: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  savet: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: Radius.md },
});
