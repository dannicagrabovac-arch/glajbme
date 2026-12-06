import { useEffect, useRef } from 'react';

import { posaljiObavestenje, pripremiObavestenja } from '@/lib/obavestenja';
import { formatKm } from '@/lib/geo';

function poruka(cetvrtina: number, preostaloKm: number): { naslov: string; tekst: string } {
  const ostalo = formatKm(preostaloKm);
  switch (cetvrtina) {
    case 1:
      return { naslov: 'Prva četvrtina je iza tebe!', tekst: `Odličan start. Još ${ostalo} km do cilja, drži ritam.` };
    case 2:
      return { naslov: 'Pola trke je gotovo!', tekst: `Stigao si do sredine. Još samo ${ostalo} km, ide ti sjajno.` };
    case 3:
      return { naslov: 'Još samo jedna četvrtina!', tekst: `Ostalo je ${ostalo} km do cilja. Skupi snagu za završnicu.` };
    default:
      return { naslov: 'Cilj! Svaka čast!', tekst: 'Završio si celu stazu. Ponosni smo na tebe.' };
  }
}

/**
 * Salje obavestenje kad trkac predje 25%, 50%, 75% i 100% staze.
 * Prvo merenje samo postavlja polaznu tacku (ako neko otvori trku usred staze, ne dobija stara obavestenja).
 */
export function useCetvrtine(predjenoKm: number, ukupnoKm: number, preostaloKm: number, aktivno: boolean) {
  const poslednja = useRef<number | null>(null);

  useEffect(() => {
    if (aktivno) void pripremiObavestenja();
  }, [aktivno]);

  useEffect(() => {
    if (!aktivno || ukupnoKm <= 0) return;
    const napredak = Math.min(1, Math.max(0, (ukupnoKm - preostaloKm) / ukupnoKm, predjenoKm / ukupnoKm));
    const cetvrtina = Math.min(4, Math.floor(napredak * 4));

    if (poslednja.current === null) {
      poslednja.current = cetvrtina;
      return;
    }
    if (cetvrtina > poslednja.current) {
      poslednja.current = cetvrtina;
      const { naslov, tekst } = poruka(cetvrtina, preostaloKm);
      void posaljiObavestenje(naslov, tekst);
    }
  }, [predjenoKm, ukupnoKm, preostaloKm, aktivno]);
}
