import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { koristanKorak, useLokacija } from '@/hooks/use-location';
import type { Koordinata } from '@/lib/api';
import { duzinaRute, kumulativno, najbliziIndeks } from '@/lib/geo';

/** Ako je trkač dalje od ovoliko metara od rute, napredak se ne računa po ruti. */
const MAX_UDALJENOST_OD_RUTE = 400;

/**
 * Prati trku: vreme, predjenu razdaljinu (GPS), brzinu i preostalo do cilja.
 * Pauza zaustavlja vreme i računanje razdaljine.
 */
export function useRunTracker(ruta: Koordinata[]) {
  const [sekunde, setSekunde] = useState(0);
  const [pauza, setPauza] = useState(false);
  const [metri, setMetri] = useState(0);
  const pauzaRef = useRef(pauza);
  useEffect(() => {
    pauzaRef.current = pauza;
  }, [pauza]);

  const { pozicija, dozvola } = useLokacija(true, {
    visokaTacnost: true,
    naTacku: (p, prethodna) => {
      if (pauzaRef.current) return;
      const korak = koristanKorak(p, prethodna);
      if (korak > 0) setMetri((m) => m + korak);
    },
  });

  useEffect(() => {
    if (pauza) return;
    const t = setInterval(() => setSekunde((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [pauza]);

  const kumul = useMemo(() => kumulativno(ruta), [ruta]);
  const ukupno = useMemo(() => duzinaRute(ruta), [ruta]);

  const naRuti = useMemo(() => {
    if (!pozicija || ruta.length === 0) return null;
    const { indeks, udaljenost } = najbliziIndeks(ruta, pozicija);
    return udaljenost <= MAX_UDALJENOST_OD_RUTE ? indeks : null;
  }, [pozicija, ruta]);

  const preostaloM = naRuti != null ? Math.max(0, ukupno - kumul[naRuti]) : Math.max(0, ukupno - metri);

  const prebaciPauzu = useCallback(() => setPauza((p) => !p), []);

  return {
    sekunde,
    pauza,
    prebaciPauzu,
    pozicija,
    dozvola,
    predjenoKm: metri / 1000,
    preostaloKm: preostaloM / 1000,
    ukupnoKm: ukupno / 1000,
    brzinaKmh: pauza ? 0 : (pozicija?.brzinaKmh ?? null),
    /** indeks tačke rute do koje je trkač stigao, ili null ako nije na ruti */
    napredak: naRuti,
  };
}
