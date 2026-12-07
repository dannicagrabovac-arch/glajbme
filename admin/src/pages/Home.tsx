import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../api';
import { Ikona, Strana } from '../ui';

export function Home({ onOdjava }: { onOdjava: () => void }) {
  const [brojVolontera, setBrojVolontera] = useState<number | null>(null);
  const [brojDogadjaja, setBrojDogadjaja] = useState<number | null>(null);

  useEffect(() => {
    api.volonteri().then((l) => setBrojVolontera(l.length)).catch(() => {});
    api.dogadjaji().then((l) => setBrojDogadjaja(l.length)).catch(() => {});
  }, []);

  return (
    <Strana naslov="Dobrodošli" opis="Šta želite da uradite?" onOdjava={onOdjava}>
      <div className="izbor">
        <Link to="/volonteri" className="kartica kartica-link">
          <div className="ikona-krug">{Ikona.ljudi}</div>
          <div>
            <h2>Volonteri</h2>
            <p className="muted">Pogledajte listu volontera i dodajte nove naloge.</p>
          </div>
          <div className="broj-veliki">{brojVolontera ?? '–'}</div>
        </Link>
        <Link to="/dogadjaji" className="kartica kartica-link">
          <div className="ikona-krug">{Ikona.zastava}</div>
          <div>
            <h2>Dogadjaji</h2>
            <p className="muted">Pogledajte dogadjaje, dodajte nove i uredite staze na mapi.</p>
          </div>
          <div className="broj-veliki">{brojDogadjaja ?? '–'}</div>
        </Link>
      </div>
    </Strana>
  );
}
