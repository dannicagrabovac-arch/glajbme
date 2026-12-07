import { useCallback, useEffect, useState, type FormEvent } from 'react';

import { api, type Volonter } from '../api';
import { Avatar, Greska, Ikona, Modal, Potvrda, Strana, useToast } from '../ui';

function nasumicnaSifra(): string {
  const znaci = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bajtovi = crypto.getRandomValues(new Uint32Array(12));
  return Array.from(bajtovi, (b) => znaci[b % znaci.length]).join('');
}

function FormaVolontera({
  volonter,
  onSacuvano,
  onZatvori,
}: {
  volonter: Volonter | null;
  onSacuvano: (v: Volonter) => void;
  onZatvori: () => void;
}) {
  const [naziv, setNaziv] = useState(volonter?.naziv ?? '');
  const [email, setEmail] = useState(volonter?.email ?? '');
  const [telefon, setTelefon] = useState(volonter?.telefon ?? '');
  const [lozinka, setLozinka] = useState('');
  const [greska, setGreska] = useState('');
  const [salje, setSalje] = useState(false);

  async function sacuvaj(e: FormEvent) {
    e.preventDefault();
    setGreska('');
    setSalje(true);
    try {
      const rezultat = volonter
        ? await api.izmeniVolontera(volonter.id, { naziv, email, telefon, ...(lozinka ? { lozinka } : {}) })
        : await api.dodajVolontera({ naziv, email, lozinka, telefon });
      onSacuvano(rezultat);
    } catch (err) {
      setGreska(err instanceof Error ? err.message : 'Nije sačuvano.');
      setSalje(false);
    }
  }

  return (
    <Modal naslov={volonter ? 'Izmena volontera' : 'Novi volonter'} onZatvori={onZatvori}>
      <form onSubmit={sacuvaj} style={{ display: 'grid', gap: 14 }}>
        <label className="polje">
          <span>Ime i prezime</span>
          <input value={naziv} onChange={(e) => setNaziv(e.target.value)} required minLength={2} maxLength={80} />
        </label>
        <label className="polje">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={120} autoComplete="off" />
        </label>
        <label className="polje">
          <span>Telefon (opciono)</span>
          <input type="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} placeholder="+381 6X XXX XXXX" maxLength={20} />
        </label>
        <div className="polje">
          <span>{volonter ? 'Nova šifra (ostavi prazno da se ne menja)' : 'Šifra'}</span>
          <div className="red-polja">
            <input
              className="input"
              value={lozinka}
              onChange={(e) => setLozinka(e.target.value)}
              required={!volonter}
              minLength={volonter ? undefined : 8}
              maxLength={100}
              autoComplete="new-password"
              aria-label="Šifra"
            />
            <button type="button" className="btn soft small" onClick={() => setLozinka(nasumicnaSifra())} style={{ minHeight: 52 }}>
              Generiši
            </button>
          </div>
          <small className="muted">Najmanje 8 znakova. Prosledi je volonteru, nakon čuvanja se više ne može videti.</small>
        </div>
        {greska ? <Greska tekst={greska} /> : null}
        <div className="akcije" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn soft" onClick={onZatvori}>
            Odustani
          </button>
          <button className="btn gradient" disabled={salje}>
            {salje ? 'Čuvanje...' : 'Sačuvaj'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function Volonteri({ onOdjava }: { onOdjava: () => void }) {
  const [lista, setLista] = useState<Volonter[] | null>(null);
  const [greska, setGreska] = useState('');
  const [forma, setForma] = useState<{ volonter: Volonter | null } | null>(null);
  const [zaBrisanje, setZaBrisanje] = useState<Volonter | null>(null);
  const toast = useToast();

  const ucitaj = useCallback(() => {
    api.volonteri().then(setLista).catch((e) => setGreska(e instanceof Error ? e.message : 'Greška.'));
  }, []);
  useEffect(ucitaj, [ucitaj]);

  return (
    <Strana
      naslov="Volonteri"
      opis="Samo administrator može da pravi i menja naloge volontera."
      nazad={{ to: '/', tekst: 'Početna' }}
      onOdjava={onOdjava}
      akcija={
        <button className="btn gradient" onClick={() => setForma({ volonter: null })}>
          {Ikona.plus} Dodaj volontera
        </button>
      }>
      {greska ? <Greska tekst={greska} /> : null}
      {lista && lista.length === 0 ? (
        <div className="prazno">
          {Ikona.ljudi}
          <p>Još nema volontera. Dodajte prvog.</p>
        </div>
      ) : null}
      <div className="lista">
        {lista?.map((v, i) => (
          <div key={v.id} className="kartica red" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
            <Avatar naziv={v.naziv} slika={v.slika} />
            <div className="tekst">
              <h3>{v.naziv}</h3>
              <p className="muted">
                {v.email}
                {v.telefon ? ` · ${v.telefon}` : ''}
              </p>
            </div>
            <div className="akcije">
              <button className="btn soft small" onClick={() => setForma({ volonter: v })}>
                Izmeni
              </button>
              <button className="btn danger-soft small" onClick={() => setZaBrisanje(v)}>
                Obriši
              </button>
            </div>
          </div>
        ))}
      </div>

      {forma ? (
        <FormaVolontera
          volonter={forma.volonter}
          onZatvori={() => setForma(null)}
          onSacuvano={() => {
            const novi = !forma.volonter;
            setForma(null);
            ucitaj();
            toast.prikazi(novi ? 'Volonter je dodat.' : 'Izmene su sačuvane.');
          }}
        />
      ) : null}
      {zaBrisanje ? (
        <Potvrda
          naslov="Brisanje volontera"
          tekst={`Nalog „${zaBrisanje.naziv}“ biće trajno obrisan, zajedno sa njegovim porukama. Ovo se ne može vratiti.`}
          dugme="Obriši"
          onZatvori={() => setZaBrisanje(null)}
          onPotvrdi={async () => {
            await api.obrisiVolontera(zaBrisanje.id);
            setZaBrisanje(null);
            ucitaj();
            toast.prikazi('Volonter je obrisan.');
          }}
        />
      ) : null}
      {toast.element}
    </Strana>
  );
}
