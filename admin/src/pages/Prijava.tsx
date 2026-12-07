import { useState, type FormEvent } from 'react';

import { api } from '../api';
import { Greska, Krugovi } from '../ui';

export function Prijava({ onPrijavljen }: { onPrijavljen: () => void }) {
  const [sifra, setSifra] = useState('');
  const [greska, setGreska] = useState('');
  const [salje, setSalje] = useState(false);

  async function potvrdi(e: FormEvent) {
    e.preventDefault();
    if (!sifra) return setGreska('Unesite šifru.');
    setGreska('');
    setSalje(true);
    try {
      await api.prijava(sifra);
      onPrijavljen();
    } catch (err) {
      setGreska(err instanceof Error ? err.message : 'Prijava nije uspela.');
      setSalje(false);
    }
  }

  return (
    <div className="prijava">
      <header className="zaglavlje">
        <Krugovi />
        <div className="zaglavlje-sadrzaj">
          <img src="/admin/logo.png" alt="GlajbMe" />
          <div>
            <h2>Admin panel</h2>
            <p className="muted">Unesite admin šifru da biste nastavili.</p>
          </div>
        </div>
      </header>
      <form className="forma" onSubmit={potvrdi}>
        <label className="polje">
          <span>Šifra</span>
          <input
            type="password"
            value={sifra}
            onChange={(e) => setSifra(e.target.value)}
            autoComplete="current-password"
            autoFocus
            maxLength={200}
          />
        </label>
        {greska ? <Greska tekst={greska} /> : null}
        <button className="btn gradient" disabled={salje}>
          {salje ? 'Prijava...' : 'Prijavi se'}
        </button>
      </form>
    </div>
  );
}
