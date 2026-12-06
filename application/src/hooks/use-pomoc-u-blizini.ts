import { useEffect, useRef } from 'react';

import type { Koordinata, Zahtev } from '@/lib/api';
import { formatKm, rastojanje } from '@/lib/geo';
import { posaljiObavestenje, pripremiObavestenja } from '@/lib/obavestenja';

/** Trkaci koji traze pomoc u ovom krugu (metri) oko volontera smatraju se "u blizini". */
export const RADIJUS_BLIZINE_M = 1000;

function udaljenostTekst(m: number): string {
  return m < 1000 ? `oko ${Math.max(50, Math.round(m / 50) * 50)} m` : `oko ${formatKm(m / 1000)} km`;
}

/** Obavestava volontera (jednom po zahtevu) kad trkac kome treba pomoc bude u njegovoj blizini. */
export function usePomocUBlizini(zahtevi: Zahtev[], pozicija: Koordinata | null) {
  const obavesteni = useRef(new Set<number>());

  useEffect(() => {
    void pripremiObavestenja();
  }, []);

  useEffect(() => {
    if (!pozicija) return;
    for (const z of zahtevi) {
      if (z.status !== 'NOV' || obavesteni.current.has(z.id)) continue;
      const d = rastojanje(pozicija, { lat: z.lat, lng: z.lng });
      if (d > RADIJUS_BLIZINE_M) continue;
      obavesteni.current.add(z.id);
      void posaljiObavestenje(
        'Trkaču u blizini treba pomoć',
        `${z.korisnik.naziv} traži pomoć, ${udaljenostTekst(d)} od tebe${z.kilometar != null ? ` (${formatKm(z.kilometar)} km staze)` : ''}.`,
      );
    }
  }, [zahtevi, pozicija]);
}
