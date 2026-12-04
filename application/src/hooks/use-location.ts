import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';

import type { Koordinata } from '@/lib/api';
import { rastojanje } from '@/lib/geo';

export type Dozvola = 'trazi' | 'odobrena' | 'odbijena';

export type Pozicija = Koordinata & { brzinaKmh: number | null; tacnost: number | null };

/** Prati poziciju dok je `aktivno`. Vraca poslednju poziciju i status dozvole. */
export function useLokacija(
  aktivno: boolean,
  opcije: { naTacku?: (p: Pozicija, prethodna: Pozicija | null) => void; visokaTacnost?: boolean } = {},
) {
  const [pozicija, setPozicija] = useState<Pozicija | null>(null);
  const [dozvola, setDozvola] = useState<Dozvola>('trazi');
  const poslednja = useRef<Pozicija | null>(null);
  const naTacku = useRef(opcije.naTacku);
  useEffect(() => {
    naTacku.current = opcije.naTacku;
  });

  useEffect(() => {
    if (!aktivno) return;
    let pretplata: Location.LocationSubscription | null = null;
    let otkazano = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (otkazano) return;
      if (status !== 'granted') {
        setDozvola('odbijena');
        return;
      }
      setDozvola('odobrena');
      const sub = await Location.watchPositionAsync(
        {
          accuracy: opcije.visokaTacnost ? Location.Accuracy.High : Location.Accuracy.Balanced,
          distanceInterval: opcije.visokaTacnost ? 5 : 20,
          timeInterval: 2000,
        },
        (loc) => {
          const p: Pozicija = {
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
            brzinaKmh: loc.coords.speed != null && loc.coords.speed >= 0 ? loc.coords.speed * 3.6 : null,
            tacnost: loc.coords.accuracy,
          };
          naTacku.current?.(p, poslednja.current);
          poslednja.current = p;
          setPozicija(p);
        },
      );
      if (otkazano) sub.remove();
      else pretplata = sub;
    })().catch(() => setDozvola('odbijena'));

    return () => {
      otkazano = true;
      pretplata?.remove();
    };
  }, [aktivno, opcije.visokaTacnost]);

  return { pozicija, dozvola };
}

/** Isti prag kao u trackeru: ignorise skokove GPS-a i nepreciznost. */
export function koristanKorak(p: Pozicija, prethodna: Pozicija | null): number {
  if (!prethodna) return 0;
  if (p.tacnost != null && p.tacnost > 35) return 0;
  const d = rastojanje(prethodna, p);
  return d >= 2 && d <= 250 ? d : 0;
}
