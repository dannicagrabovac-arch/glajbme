import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { api, type Tacka } from '../api';
import { duzinaKm, formatKm, pripremiSliku, uInput } from '../geo';
import { RutaMapa } from '../RutaMapa';
import { Greska, Ikona, Strana } from '../ui';

function podrazumevaniDatum(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  d.setHours(9, 0, 0, 0);
  return uInput(d.toISOString());
}

export function UrednikDogadjaja({ onOdjava }: { onOdjava: () => void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const novi = id === undefined;

  const [naziv, setNaziv] = useState('');
  const [datum, setDatum] = useState(podrazumevaniDatum);
  const [ruta, setRuta] = useState<Tacka[]>([]);
  const [istorija, setIstorija] = useState<Tacka[][]>([]);
  const [slikaUrl, setSlikaUrl] = useState<string | null>(null);
  const [novaSlika, setNovaSlika] = useState<{ base64: string; tip: string } | null>(null);
  const [ucitano, setUcitano] = useState(novi);
  const [greska, setGreska] = useState('');
  const [salje, setSalje] = useState(false);
  const [izmenjeno, setIzmenjeno] = useState(false);

  useEffect(() => {
    if (novi) return;
    const broj = Number(id);
    if (!Number.isInteger(broj)) return void navigate('/dogadjaji', { replace: true });
    api
      .dogadjaj(broj)
      .then((d) => {
        setNaziv(d.naziv);
        setDatum(uInput(d.datum));
        setRuta(d.ruta);
        setSlikaUrl(d.slika);
        setUcitano(true);
      })
      .catch((e) => setGreska(e instanceof Error ? e.message : 'Dogadjaj nije učitan.'));
  }, [id, novi, navigate]);

  // Upozorenje pri zatvaranju taba sa nesacuvanim izmenama
  useEffect(() => {
    if (!izmenjeno) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [izmenjeno]);

  const promeniRutu = useCallback(
    (nova: Tacka[]) => {
      setIstorija((h) => [...h.slice(-49), ruta]);
      setRuta(nova);
      setIzmenjeno(true);
    },
    [ruta],
  );

  const ponisti = useCallback(() => {
    setIstorija((h) => {
      if (h.length === 0) return h;
      setRuta(h[h.length - 1]);
      return h.slice(0, -1);
    });
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        ponisti();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [ponisti]);

  async function izaberiSliku(fajl: File | undefined) {
    if (!fajl) return;
    try {
      const s = await pripremiSliku(fajl);
      setNovaSlika({ base64: s.base64, tip: s.tip });
      setSlikaUrl(s.pregled);
      setIzmenjeno(true);
      setGreska('');
    } catch (e) {
      setGreska(e instanceof Error ? e.message : 'Slika nije učitana.');
    }
  }

  async function sacuvaj(e: FormEvent) {
    e.preventDefault();
    if (naziv.trim().length < 2) return setGreska('Unesite naziv dogadjaja.');
    if (ruta.length < 2) return setGreska('Staza mora imati najmanje 2 tačke. Kliknite na mapu da ih postavite.');
    setGreska('');
    setSalje(true);
    try {
      const telo = {
        naziv: naziv.trim(),
        datum: new Date(datum).toISOString(),
        ruta,
        ...(novaSlika ? { slikaBase64: novaSlika.base64, slikaTip: novaSlika.tip } : {}),
      };
      if (novi) await api.dodajDogadjaj(telo);
      else await api.izmeniDogadjaj(Number(id), telo);
      setIzmenjeno(false);
      navigate('/dogadjaji');
    } catch (err) {
      setGreska(err instanceof Error ? err.message : 'Nije sačuvano.');
      setSalje(false);
    }
  }

  const km = duzinaKm(ruta);

  return (
    <Strana
      naslov={novi ? 'Novi dogadjaj' : 'Uredjivanje dogadjaja'}
      opis="Kliknite na mapu da postavite tačke staze. Tačke možete prevlačiti, a desni klik na tačku je briše."
      nazad={{ to: '/dogadjaji', tekst: 'Dogadjaji' }}
      onOdjava={onOdjava}>
      {!ucitano && !greska ? <p className="muted">Učitavanje...</p> : null}
      {ucitano ? (
        <form className="urednik" onSubmit={sacuvaj}>
          <div className="kartica bocna">
            <label className="polje">
              <span>Naziv</span>
              <input
                value={naziv}
                onChange={(e) => {
                  setNaziv(e.target.value);
                  setIzmenjeno(true);
                }}
                maxLength={120}
                placeholder="npr. Beogradski maraton 2027"
              />
            </label>
            <label className="polje">
              <span>Datum i vreme</span>
              <input
                type="datetime-local"
                value={datum}
                onChange={(e) => {
                  setDatum(e.target.value);
                  setIzmenjeno(true);
                }}
                required
              />
            </label>

            <div className="polje">
              <span>Naslovna slika</span>
              <div className="slika-pregled">{slikaUrl ? <img src={slikaUrl} alt="Pregled slike" /> : Ikona.slika}</div>
              <label className="btn soft small" style={{ cursor: 'pointer' }}>
                {slikaUrl ? 'Zameni sliku' : 'Izaberi sliku'}
                <input type="file" accept="image/*" hidden onChange={(e) => izaberiSliku(e.target.files?.[0])} />
              </label>
            </div>

            <div className="statistika">
              <div>
                <b>{ruta.length}</b>
                <span className="muted">tačaka</span>
              </div>
              <div>
                <b>{formatKm(km)}</b>
                <span className="muted">kilometara</span>
              </div>
            </div>

            {greska ? <Greska tekst={greska} /> : null}
            <button className="btn gradient" disabled={salje}>
              {salje ? 'Čuvanje...' : novi ? 'Napravi dogadjaj' : 'Sačuvaj izmene'}
            </button>
          </div>

          <div className="mapa-okvir">
            <RutaMapa
              ruta={ruta}
              onDodaj={(t) => promeniRutu([...ruta, t])}
              onPomeri={(i, t) => promeniRutu(ruta.map((x, k) => (k === i ? t : x)))}
              onObrisi={(i) => promeniRutu(ruta.filter((_, k) => k !== i))}
            />
            <div className="mapa-alati">
              <button type="button" className="btn soft small" onClick={ponisti} disabled={istorija.length === 0}>
                Poništi
              </button>
              <button type="button" className="btn soft small" disabled={ruta.length < 2} onClick={() => promeniRutu([...ruta].reverse())}>
                Obrni smer
              </button>
              <button type="button" className="btn soft small" disabled={ruta.length < 3} onClick={() => promeniRutu([...ruta, ruta[0]])}>
                Zatvori krug
              </button>
              <button type="button" className="btn danger-soft small" disabled={ruta.length === 0} onClick={() => promeniRutu([])}>
                Obriši sve
              </button>
            </div>
            <div className="mapa-uputstvo">Klik: nova tačka · Prevlačenje: pomeri · Desni klik: obriši · Ctrl+Z: poništi</div>
          </div>
        </form>
      ) : null}
      {!ucitano && greska ? <Greska tekst={greska} /> : null}
    </Strana>
  );
}
