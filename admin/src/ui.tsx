import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export const Ikona = {
  nazad: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
  ),
  odjava: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></svg>
  ),
  ljudi: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
  ),
  zastava: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22V4" /><path d="M4 4h13l-2 4 2 4H4" /></svg>
  ),
  plus: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
  ),
  kalendar: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
  ),
  ruta: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="19" r="3" /><circle cx="18" cy="5" r="3" /><path d="M9 19h7a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7" /></svg>
  ),
  upozorenje: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
  ),
  slika: (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></svg>
  ),
};

export function Krugovi() {
  return (
    <>
      <div className="krug a" />
      <div className="krug b" />
    </>
  );
}

type StranaProps = {
  naslov: string;
  opis?: string;
  nazad?: { to: string; tekst: string };
  onOdjava?: () => void;
  children: ReactNode;
  /** zaglavlje bez prostora ispod naslova (za urednik sa mapom) */
  akcija?: ReactNode;
};

export function Strana({ naslov, opis, nazad, onOdjava, akcija, children }: StranaProps) {
  return (
    <>
      <header className="zaglavlje">
        <Krugovi />
        <div className="zaglavlje-sadrzaj">
          <div className="traka">
            <Link to="/" className="brend">
              <img src="/admin/logo.png" alt="" />
              <span>
                GlajbMe
                <small>Admin panel</small>
              </span>
            </Link>
            {onOdjava ? (
              <button className="icon-btn" onClick={onOdjava} aria-label="Odjavi se" title="Odjavi se">
                {Ikona.odjava}
              </button>
            ) : null}
          </div>
          {nazad ? (
            <Link to={nazad.to} className="nazad">
              {Ikona.nazad} {nazad.tekst}
            </Link>
          ) : null}
          <div className="alatna-traka" style={{ marginBottom: 0 }}>
            <div className="naslov-strane">
              <h1>{naslov}</h1>
              {opis ? <p className="muted">{opis}</p> : null}
            </div>
            {akcija}
          </div>
        </div>
      </header>
      <main className="sadrzaj">{children}</main>
    </>
  );
}

export function Avatar({ naziv, slika }: { naziv: string; slika?: string | null }) {
  const inicijali = naziv
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((r) => r[0]?.toUpperCase())
    .join('');
  return <div className="avatar">{slika ? <img src={slika} alt="" /> : inicijali || '?'}</div>;
}

export function Greska({ tekst }: { tekst: string }) {
  return (
    <div className="greska" role="alert">
      {Ikona.upozorenje}
      <span>{tekst}</span>
    </div>
  );
}

export function Modal({ naslov, onZatvori, children }: { naslov: string; onZatvori: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onZatvori();
    window.addEventListener('keydown', k);
    ref.current?.querySelector<HTMLElement>('input, button')?.focus();
    return () => window.removeEventListener('keydown', k);
  }, [onZatvori]);
  return (
    <div className="zavesa" onMouseDown={(e) => e.target === e.currentTarget && onZatvori()}>
      <div className="kartica modal" role="dialog" aria-modal="true" aria-label={naslov} ref={ref}>
        <h2>{naslov}</h2>
        {children}
      </div>
    </div>
  );
}

export function Potvrda({
  naslov,
  tekst,
  dugme,
  onPotvrdi,
  onZatvori,
}: {
  naslov: string;
  tekst: string;
  dugme: string;
  onPotvrdi: () => Promise<void> | void;
  onZatvori: () => void;
}) {
  const [radi, setRadi] = useState(false);
  const [greska, setGreska] = useState('');
  return (
    <Modal naslov={naslov} onZatvori={onZatvori}>
      <p className="muted">{tekst}</p>
      {greska ? <Greska tekst={greska} /> : null}
      <div className="akcije" style={{ justifyContent: 'flex-end' }}>
        <button className="btn soft" onClick={onZatvori}>
          Odustani
        </button>
        <button
          className="btn danger-soft"
          disabled={radi}
          onClick={async () => {
            setRadi(true);
            try {
              await onPotvrdi();
            } catch (e) {
              setGreska(e instanceof Error ? e.message : 'Greška.');
              setRadi(false);
            }
          }}>
          {radi ? 'Brisanje...' : dugme}
        </button>
      </div>
    </Modal>
  );
}

export function useToast() {
  const [poruka, setPoruka] = useState('');
  useEffect(() => {
    if (!poruka) return;
    const t = setTimeout(() => setPoruka(''), 2600);
    return () => clearTimeout(t);
  }, [poruka]);
  const prikazi = useCallback((p: string) => setPoruka(p), []);
  const element = poruka ? (
    <div className="toast" role="status">
      {poruka}
    </div>
  ) : null;
  return { prikazi, element };
}
