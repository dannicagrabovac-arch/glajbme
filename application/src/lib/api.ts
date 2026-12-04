import { API_URL } from '@/lib/config';

export type Uloga = 'MARATONAC' | 'VOLONTER';

export type Korisnik = {
  id: number;
  naziv: string;
  email: string;
  uloga: Uloga;
  slika: string | null;
  telefon?: string | null;
};

export type Koordinata = { lat: number; lng: number };

export type Dogadjaj = {
  id: number;
  naziv: string;
  datum: string;
  slika: string | null;
  ruta: Koordinata[];
};

export type Poruka = {
  id: number;
  tekst: string;
  createdAt: string;
  autor: { id: number; naziv: string };
};

export type Zahtev = {
  id: number;
  dogadjajId: number;
  lat: number;
  lng: number;
  kilometar: number | null;
  status: 'NOV' | 'POSLATO' | 'OTKAZAN';
  createdAt: string;
  updatedAt: string;
  korisnik: { id: number; naziv: string; slika: string | null; telefon: string | null };
  poruke: Poruka[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setToken(value: string | null) {
  token = value;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError('Nema veze sa serverom. Proveri internet i pokušaj ponovo.', 0);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized?.();
    throw new ApiError(data?.greska ?? 'Došlo je do greške.', res.status);
  }
  return data as T;
}

export type Prijavljen = { korisnik: Korisnik; token: string };

export const api = {
  prijava: (email: string, lozinka: string) =>
    request<Prijavljen>('POST', '/korisnik/login', { email, lozinka }),
  registracija: (podaci: {
    naziv: string;
    email: string;
    lozinka: string;
    uloga: Uloga;
    telefon?: string;
  }) => request<Prijavljen>('POST', '/korisnik', podaci),
  ja: () => request<Korisnik>('GET', '/korisnik/me'),
  promeniSliku: (uri: string, mime = 'image/jpeg') => {
    const form = new FormData();
    const ime = `slika.${mime.split('/')[1] ?? 'jpg'}`;
    // React Native prihvata { uri, name, type } kao fajl u FormData
    form.append('slika', { uri, name: ime, type: mime } as unknown as Blob);
    return request<Korisnik>('PUT', '/korisnik', form);
  },
  obrisiNalog: (id: number) => request<void>('DELETE', `/korisnik/${id}`),

  dogadjaji: () => request<Dogadjaj[]>('GET', '/dogadjaj'),
  dogadjaj: (id: number) => request<Dogadjaj>('GET', `/dogadjaj/${id}`),

  // Maratonac
  trazimPomoc: (dogadjajId: number, lat: number, lng: number, kilometar: number | null) =>
    request<Zahtev>('POST', '/zahtev', { dogadjajId, lat, lng, kilometar }),
  mojZahtev: (dogadjajId: number) =>
    request<Zahtev | null>('GET', `/zahtev/moj?dogadjajId=${dogadjajId}`),
  otkaziZahtev: (id: number) => request<void>('DELETE', `/zahtev/${id}`),

  // Volonter
  zahtevi: (dogadjajId: number) => request<Zahtev[]>('GET', `/zahtev?dogadjajId=${dogadjajId}`),
  posaljiObavestenje: (zahtevId: number, tekst: string) =>
    request<Zahtev>('POST', `/zahtev/${zahtevId}/poruka`, { tekst }),
};
