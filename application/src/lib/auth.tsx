import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { api, setToken, setUnauthorizedHandler, type Korisnik, type Uloga } from '@/lib/api';

const TOKEN_KEY = 'glajbme.token';

export type NacrtNaloga = {
  naziv: string;
  email: string;
  uloga: Uloga;
  lozinka: string;
  /** izabrana profilna slika (opciono) */
  slika: { uri: string; base64: string; mime: string } | null;
};

type AuthState = {
  /** true dok se proverava sacuvana sesija pri pokretanju */
  ucitavanje: boolean;
  korisnik: Korisnik | null;
  nacrt: Partial<NacrtNaloga>;
  postaviNacrt: (deo: Partial<NacrtNaloga>) => void;
  prijava: (email: string, lozinka: string) => Promise<void>;
  registracija: (telefon: string) => Promise<void>;
  odjava: () => Promise<void>;
  osveziKorisnika: (korisnik: Korisnik) => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ucitavanje, setUcitavanje] = useState(true);
  const [korisnik, setKorisnik] = useState<Korisnik | null>(null);
  const [nacrt, setNacrt] = useState<Partial<NacrtNaloga>>({});

  const odjava = useCallback(async () => {
    setToken(null);
    setKorisnik(null);
    setNacrt({});
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => void odjava());
    return () => setUnauthorizedHandler(null);
  }, [odjava]);

  // Obnavljanje sesije pri pokretanju aplikacije
  useEffect(() => {
    (async () => {
      try {
        const sacuvan = await SecureStore.getItemAsync(TOKEN_KEY);
        if (sacuvan) {
          setToken(sacuvan);
          setKorisnik(await api.ja());
        }
      } catch {
        setToken(null);
      } finally {
        setUcitavanje(false);
      }
    })();
  }, []);

  const prihvati = useCallback(async (korisnik: Korisnik, token: string) => {
    setToken(token);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setKorisnik(korisnik);
    setNacrt({});
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      ucitavanje,
      korisnik,
      nacrt,
      postaviNacrt: (deo) => setNacrt((stari) => ({ ...stari, ...deo })),
      prijava: async (email, lozinka) => {
        const r = await api.prijava(email.trim(), lozinka);
        await prihvati(r.korisnik, r.token);
      },
      registracija: async (telefon) => {
        const { naziv, email, lozinka, uloga } = nacrt;
        if (!naziv || !email || !lozinka || !uloga) throw new Error('Podaci o nalogu nisu potpuni.');
        const r = await api.registracija({
          naziv,
          email,
          lozinka,
          uloga,
          telefon,
          slikaBase64: nacrt.slika?.base64,
          slikaTip: nacrt.slika?.mime,
        });
        await prihvati(r.korisnik, r.token);
      },
      odjava,
      osveziKorisnika: setKorisnik,
    }),
    [ucitavanje, korisnik, nacrt, prihvati, odjava],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth mora da se koristi unutar AuthProvider-a');
  return ctx;
}
