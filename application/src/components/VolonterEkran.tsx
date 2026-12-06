import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { MapHeader } from '@/components/map/MapHeader';
import { RouteMap } from '@/components/map/RouteMap';
import { Sheet } from '@/components/map/Sheet';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { Fonts, Radius } from '@/constants/theme';
import { useLokacija } from '@/hooks/use-location';
import { usePomocUBlizini } from '@/hooks/use-pomoc-u-blizini';
import { usePoll } from '@/hooks/use-poll';
import { useTheme } from '@/hooks/use-theme';
import { api, type Dogadjaj, type Zahtev } from '@/lib/api';
import { formatKm } from '@/lib/geo';

const PREDLOG = 'Vidimo tvoju lokaciju. Volonter je na putu.';

function VrstaZahteva({ zahtev, onPress }: { zahtev: Zahtev; onPress: () => void }) {
  const theme = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.vrsta, { backgroundColor: theme.soft }]}>
      <Avatar naziv={zahtev.korisnik.naziv} slika={zahtev.korisnik.slika} size={36} />
      <View style={styles.flex}>
        <AppText variant="bodyBold" numberOfLines={1}>
          {zahtev.korisnik.naziv}
        </AppText>
        {zahtev.kilometar != null ? (
          <AppText variant="small" color="textMuted">
            {formatKm(zahtev.kilometar)} km staze
          </AppText>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
    </PressableScale>
  );
}

export function VolonterEkran({ dogadjaj }: { dogadjaj: Dogadjaj }) {
  const theme = useTheme();
  const [gore, setGore] = useState(110);
  const [dole, setDole] = useState(240);
  const [zahtevi, setZahtevi] = useState<Zahtev[]>([]);
  const [izabranId, setIzabranId] = useState<number | null>(null);
  const [tekst, setTekst] = useState(PREDLOG);
  const [saljeSe, setSaljeSe] = useState(false);
  const [poslato, setPoslato] = useState(false);

  const { pozicija } = useLokacija(true);

  usePoll(async () => setZahtevi(await api.zahtevi(dogadjaj.id)), 5000);

  usePomocUBlizini(zahtevi, pozicija);

  const aktivni = useMemo(() => zahtevi.filter((z) => z.status === 'NOV'), [zahtevi]);
  const izabran = zahtevi.find((z) => z.id === izabranId) ?? null;

  const otvori = useCallback((z: Zahtev) => {
    setIzabranId(z.id);
    setPoslato(z.status === 'POSLATO');
    setTekst(PREDLOG);
  }, []);

  const nazadNaMapu = useCallback(() => {
    setIzabranId(null);
    setPoslato(false);
  }, []);

  const posalji = useCallback(async () => {
    if (!izabran) return;
    const poruka = tekst.trim();
    if (!poruka) return;
    setSaljeSe(true);
    try {
      const azuriran = await api.posaljiObavestenje(izabran.id, poruka);
      setZahtevi((lista) => lista.map((z) => (z.id === azuriran.id ? azuriran : z)));
      setPoslato(true);
    } catch (e) {
      Alert.alert('Obaveštenje nije poslato', e instanceof Error ? e.message : 'Pokušaj ponovo.');
    } finally {
      setSaljeSe(false);
    }
  }, [izabran, tekst]);

  const poslednjaPoruka = izabran?.poruke[izabran.poruke.length - 1];

  return (
    <View style={styles.flex}>
      <RouteMap
        ruta={dogadjaj.ruta}
        ja={pozicija}
        zahtevi={zahtevi}
        izabraniZahtev={izabranId}
        onZahtev={otvori}
        gore={gore}
        dole={dole}
      />
      <MapHeader natpis="Volonterski tim" naslov={dogadjaj.naziv} status={{ text: 'Uživo', tone: 'success' }} onLayout={setGore} />

      <Sheet onLayout={setDole}>
        {izabran ? (
          <View style={styles.kartica}>
            <View style={styles.naslovRed}>
              <AppText variant="title" style={styles.flex}>
                Zahtev za pomoć
              </AppText>
              <Badge text={poslato || izabran.status === 'POSLATO' ? 'Poslato' : 'Novo'} tone={poslato || izabran.status === 'POSLATO' ? 'success' : 'danger'} />
            </View>

            <View style={styles.trkac}>
              <Avatar naziv={izabran.korisnik.naziv} slika={izabran.korisnik.slika} size={48} />
              <View style={styles.flex}>
                <AppText variant="heading" numberOfLines={1}>
                  {izabran.korisnik.naziv}
                </AppText>
                <AppText variant="small" color="textMuted">
                  {izabran.kilometar != null ? `${formatKm(izabran.kilometar)} km staze` : 'Na stazi'}
                  {izabran.korisnik.telefon ? ` · ${izabran.korisnik.telefon}` : ''}
                </AppText>
              </View>
            </View>

            {poslato ? (
              <>
                <View style={[styles.okvir, { backgroundColor: theme.successSoft }]}>
                  <AppText variant="smallBold" style={{ color: theme.onSuccessSoft }}>
                    Obaveštenje je poslato
                  </AppText>
                  <AppText variant="body" style={{ color: theme.onSuccessSoft }}>
                    {poslednjaPoruka?.tekst ?? tekst}
                  </AppText>
                </View>
                <Button title="Nazad na mapu" variant="soft" onPress={nazadNaMapu} />
              </>
            ) : (
              <>
                <View style={[styles.okvir, { backgroundColor: theme.soft }]}>
                  <AppText variant="smallBold" color="accent">
                    Predlog obaveštenja
                  </AppText>
                  <TextInput
                    value={tekst}
                    onChangeText={setTekst}
                    multiline
                    maxLength={500}
                    accessibilityLabel="Tekst obaveštenja"
                    placeholderTextColor={theme.placeholder}
                    selectionColor={theme.tint}
                    style={[styles.tekst, { color: theme.text }]}
                  />
                </View>
                <Button
                  title="Pošalji obaveštenje"
                  variant="primary"
                  icon={<Ionicons name="paper-plane-outline" size={20} color={theme.onPrimary} />}
                  onPress={posalji}
                  loading={saljeSe}
                  disabled={!tekst.trim()}
                />
                <Button title="Nazad na mapu" variant="soft" onPress={nazadNaMapu} />
              </>
            )}
          </View>
        ) : (
          <View style={styles.kartica}>
            <View style={styles.naslovRed}>
              <AppText variant="title" style={styles.flex}>
                Zahtevi za pomoć
              </AppText>
              <Badge text={`${aktivni.length} ${aktivni.length === 1 ? 'aktivan' : 'aktivnih'}`} tone={aktivni.length ? 'danger' : 'neutral'} />
            </View>

            {aktivni.length === 0 ? (
              <AppText variant="body" color="textMuted">
                Trenutno nema novih zahteva na stazi.
              </AppText>
            ) : aktivni.length === 1 ? (
              <>
                <AppText variant="body" color="textMuted">
                  Dodirni crvenu oznaku ili otvori zahtev ispod.
                </AppText>
                <Button title="Pogledaj detalje zahteva" variant="primary" onPress={() => otvori(aktivni[0])} />
              </>
            ) : (
              <ScrollView style={styles.lista} contentContainerStyle={styles.listaSadrzaj} showsVerticalScrollIndicator={false}>
                {aktivni.map((z) => (
                  <VrstaZahteva key={z.id} zahtev={z} onPress={() => otvori(z)} />
                ))}
              </ScrollView>
            )}
          </View>
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  kartica: { gap: 12 },
  naslovRed: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  trkac: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  okvir: { borderRadius: Radius.md, padding: 14, gap: 4 },
  tekst: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 21, minHeight: 42, padding: 0, textAlignVertical: 'top' },
  vrsta: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: Radius.md },
  lista: { maxHeight: 190 },
  listaSadrzaj: { gap: 8 },
});
