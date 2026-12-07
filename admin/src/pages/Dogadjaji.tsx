import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { api, type Dogadjaj } from '../api';
import { duzinaKm, formatDatum, formatKm } from '../geo';
import { Greska, Ikona, Potvrda, Strana, useToast } from '../ui';

const MESECI = ['JAN', 'FEB', 'MAR', 'APR', 'MAJ', 'JUN', 'JUL', 'AVG', 'SEP', 'OKT', 'NOV', 'DEC'];

export function Dogadjaji({ onOdjava }: { onOdjava: () => void }) {
  const [lista, setLista] = useState<Dogadjaj[] | null>(null);
  const [greska, setGreska] = useState('');
  const [zaBrisanje, setZaBrisanje] = useState<Dogadjaj | null>(null);
  const toast = useToast();

  const ucitaj = useCallback(() => {
    api.dogadjaji().then(setLista).catch((e) => setGreska(e instanceof Error ? e.message : 'Greška.'));
  }, []);
  useEffect(ucitaj, [ucitaj]);

  return (
    <Strana
      naslov="Dogadjaji"
      opis="Dodajte dogadjaje i iscrtajte stazu na mapi."
      nazad={{ to: '/', tekst: 'Početna' }}
      onOdjava={onOdjava}
      akcija={
        <Link to="/dogadjaji/novi" className="btn gradient" style={{ textDecoration: 'none' }}>
          {Ikona.plus} Dodaj dogadjaj
        </Link>
      }>
      {greska ? <Greska tekst={greska} /> : null}
      {lista && lista.length === 0 ? (
        <div className="prazno">
          {Ikona.zastava}
          <p>Još nema dogadjaja. Dodajte prvi.</p>
        </div>
      ) : null}
      <div className="mreza">
        {lista?.map((d, i) => {
          const datum = new Date(d.datum);
          return (
            <article key={d.id} className="kartica dogadjaj" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
              <div className="naslovna">
                {d.slika ? <img src={d.slika} alt="" loading="lazy" /> : null}
                <div className="datum-oznaka">
                  {datum.getDate()}
                  <small>{MESECI[datum.getMonth()]}</small>
                </div>
              </div>
              <div className="telo">
                <h3>{d.naziv}</h3>
                <div className="cipovi">
                  <span className="cip">
                    {Ikona.kalendar} {formatDatum(d.datum)}
                  </span>
                  <span className="cip">
                    {Ikona.ruta} {formatKm(duzinaKm(d.ruta))} km · {d.ruta.length} tačaka
                  </span>
                </div>
                <div className="akcije">
                  <Link to={`/dogadjaji/${d.id}`} className="btn soft small" style={{ textDecoration: 'none', flex: 1 }}>
                    Uredi
                  </Link>
                  <button className="btn danger-soft small" onClick={() => setZaBrisanje(d)}>
                    Obriši
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {zaBrisanje ? (
        <Potvrda
          naslov="Brisanje dogadjaja"
          tekst={`Dogadjaj „${zaBrisanje.naziv}“ biće trajno obrisan, zajedno sa svim zahtevima za pomoć na njemu. Ovo se ne može vratiti.`}
          dugme="Obriši"
          onZatvori={() => setZaBrisanje(null)}
          onPotvrdi={async () => {
            await api.obrisiDogadjaj(zaBrisanje.id);
            setZaBrisanje(null);
            ucitaj();
            toast.prikazi('Dogadjaj je obrisan.');
          }}
        />
      ) : null}
      {toast.element}
    </Strana>
  );
}
