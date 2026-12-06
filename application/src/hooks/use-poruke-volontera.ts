import { useEffect, useRef } from 'react';

import type { Zahtev } from '@/lib/api';
import { posaljiObavestenje, pripremiObavestenja } from '@/lib/obavestenja';

/**
 * Salje obavestenje trkacu kad volonter posalje poruku na njegov zahtev za pomoc.
 * Poruke koje vec postoje kad se zahtev prvi put ucita (npr. ponovno otvaranje aplikacije) ne prijavljuju se,
 * jer ih trkac odmah vidi na ekranu.
 */
export function usePorukeVolontera(zahtev: Zahtev | null) {
  const videne = useRef<Set<number> | null>(null);

  useEffect(() => {
    void pripremiObavestenja();
  }, []);

  useEffect(() => {
    if (!zahtev) {
      videne.current = null; // zahtev otkazan ili ga nema: sledeci pocinje ispocetka
      return;
    }
    if (videne.current === null) {
      videne.current = new Set(zahtev.poruke.map((p) => p.id));
      return;
    }
    for (const p of zahtev.poruke) {
      if (videne.current.has(p.id)) continue;
      videne.current.add(p.id);
      void posaljiObavestenje(`Poruka od volontera ${p.autor.naziv}`, p.tekst);
    }
  }, [zahtev]);
}
