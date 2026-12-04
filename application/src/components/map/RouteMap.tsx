import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import { darkMapStyle, lightMapStyle } from '@/components/map/mapStyle';
import { Brand, Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Koordinata, Zahtev } from '@/lib/api';

type Props = {
  ruta: Koordinata[];
  /** indeks tačke rute do koje je trkač stigao (prethodni deo se crta tamnije) */
  napredak?: number | null;
  ja?: Koordinata | null;
  /** zahtevi za pomoć (volonterski prikaz) */
  zahtevi?: Zahtev[];
  izabraniZahtev?: number | null;
  onZahtev?: (zahtev: Zahtev) => void;
  /** moj zahtev za pomoć (trkački prikaz): crveni marker na mojoj poziciji */
  traziPomoc?: boolean;
  /** prostor koji prekrivaju zaglavlje i donji panel, da se ruta ne sakrije */
  gore: number;
  dole: number;
};

const toLatLng = (k: Koordinata) => ({ latitude: k.lat, longitude: k.lng });

/** Marker se iscrtava kao slika; posle kratkog vremena prestajemo da pratimo promene (performanse). */
function StaticMarker({ children, ...rest }: React.ComponentProps<typeof Marker>) {
  const [prati, setPrati] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setPrati(false), 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <Marker {...rest} tracksViewChanges={prati}>
      {children}
    </Marker>
  );
}

export function RouteMap({
  ruta,
  napredak,
  ja,
  zahtevi = [],
  izabraniZahtev,
  onZahtev,
  traziPomoc,
  gore,
  dole,
}: Props) {
  const theme = useTheme();
  const mapa = useRef<MapView>(null);
  const [spremna, setSpremna] = useState(false);

  const tacke = useMemo(() => ruta.map(toLatLng), [ruta]);
  const gotov = napredak != null && napredak > 0 ? tacke.slice(0, napredak + 1) : [];
  const preostalo = napredak != null && napredak > 0 ? tacke.slice(napredak) : tacke;

  // Prilagodi prikaz ruti kad je mapa spremna ili se promeni raspored panela
  useEffect(() => {
    if (!spremna || tacke.length === 0) return;
    mapa.current?.fitToCoordinates(tacke, {
      edgePadding: { top: gore + 24, bottom: dole + 24, left: 32, right: 32 },
      animated: true,
    });
  }, [spremna, tacke, gore, dole]);

  const cilj = tacke[tacke.length - 1];

  return (
    <MapView
      ref={mapa}
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFill}
      customMapStyle={theme.dark ? darkMapStyle : lightMapStyle}
      initialRegion={{ latitude: 44.8125, longitude: 20.4612, latitudeDelta: 0.08, longitudeDelta: 0.08 }}
      onMapReady={() => setSpremna(true)}
      toolbarEnabled={false}
      showsCompass={false}
      showsPointsOfInterests={false}
      rotateEnabled={false}
      pitchEnabled={false}>
      {preostalo.length > 1 && (
        <Polyline coordinates={preostalo} strokeColor={theme.route} strokeWidth={5} lineCap="round" lineJoin="round" />
      )}
      {gotov.length > 1 && (
        <Polyline coordinates={gotov} strokeColor={theme.routeDone} strokeWidth={5} lineCap="round" lineJoin="round" />
      )}

      {cilj && (
        <StaticMarker coordinate={cilj} anchor={{ x: 0.5, y: 0.5 }} title="Cilj">
          <View style={styles.cilj}>
            <View style={styles.ciljZastava} />
          </View>
        </StaticMarker>
      )}

      {ja && (
        <>
          <Circle
            center={toLatLng(ja)}
            radius={traziPomoc ? 60 : 45}
            fillColor={traziPomoc ? 'rgba(239,71,111,0.22)' : 'rgba(17,160,219,0.2)'}
            strokeColor="transparent"
          />
          <StaticMarker coordinate={toLatLng(ja)} anchor={{ x: 0.5, y: 0.5 }} title="Ti si ovde">
            {traziPomoc ? (
              <View style={[styles.tacka, { backgroundColor: Brand.red }]}>
                <Text style={styles.plus}>+</Text>
              </View>
            ) : (
              <View style={[styles.tacka, { backgroundColor: Brand.ink }]}>
                <View style={styles.tackaSredina} />
              </View>
            )}
          </StaticMarker>
        </>
      )}

      {zahtevi.map((z) => {
        const izabran = z.id === izabraniZahtev;
        const poslato = z.status === 'POSLATO';
        return (
          <StaticMarker
            key={`${z.id}-${z.status}-${izabran}`}
            coordinate={{ latitude: z.lat, longitude: z.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
            title={`Zahtev za pomoć · ${z.korisnik.naziv}`}
            onPress={() => onZahtev?.(z)}>
            <View
              style={[
                styles.halo,
                { backgroundColor: poslato ? 'rgba(111,192,85,0.25)' : 'rgba(239,71,111,0.25)' },
                izabran && styles.haloVece,
              ]}>
              <View style={[styles.tacka, { backgroundColor: poslato ? Brand.green : Brand.red }]}>
                <Text style={styles.plus}>{poslato ? '✓' : '+'}</Text>
              </View>
            </View>
          </StaticMarker>
        );
      })}
    </MapView>
  );
}

const styles = StyleSheet.create({
  cilj: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Brand.ink,
    borderWidth: 2,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ciljZastava: { width: 10, height: 10, backgroundColor: '#ffffff', borderRadius: 2 },
  tacka: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tackaSredina: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ffffff' },
  plus: { color: '#ffffff', fontFamily: Fonts.black, fontSize: 16, lineHeight: 18, includeFontPadding: false },
  halo: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  haloVece: { width: 68, height: 68, borderRadius: 34 },
});
