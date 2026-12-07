import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';

import { api, postaviIstekSesije } from './api';
import { Dogadjaji } from './pages/Dogadjaji';
import { Home } from './pages/Home';
import { Prijava } from './pages/Prijava';
import { UrednikDogadjaja } from './pages/UrednikDogadjaja';
import { Volonteri } from './pages/Volonteri';

export function App() {
  const [prijavljen, setPrijavljen] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .sesija()
      .then(() => setPrijavljen(true))
      .catch(() => setPrijavljen(false));
  }, []);

  const odjava = useCallback(async () => {
    await api.odjava().catch(() => {});
    setPrijavljen(false);
    navigate('/');
  }, [navigate]);

  useEffect(() => {
    postaviIstekSesije(() => setPrijavljen(false));
    return () => postaviIstekSesije(null);
  }, []);

  if (prijavljen === null) return null;
  if (!prijavljen) return <Prijava onPrijavljen={() => setPrijavljen(true)} />;

  return (
    <Routes>
      <Route path="/" element={<Home onOdjava={odjava} />} />
      <Route path="/volonteri" element={<Volonteri onOdjava={odjava} />} />
      <Route path="/dogadjaji" element={<Dogadjaji onOdjava={odjava} />} />
      <Route path="/dogadjaji/novi" element={<UrednikDogadjaja onOdjava={odjava} />} />
      <Route path="/dogadjaji/:id" element={<UrednikDogadjaja onOdjava={odjava} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
