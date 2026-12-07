export type Tacka = { lat: number; lng: number };

export type Volonter = {
  id: number;
  naziv: string;
  email: string;
  telefon: string | null;
  slika: string | null;
  createdAt: string;
};

export type Dogadjaj = {
  id: number;
  naziv: string;
  datum: string;
  slika: string | null;
  ruta: Tacka[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

let naIstekluSesiju: (() => void) | null = null;
export function postaviIstekSesije(fn: (() => void) | null) {
  naIstekluSesiju = fn;
}

async function zahtev<T>(metod: string, putanja: string, telo?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1/admin${putanja}`, {
      method: metod,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        // Obavezno zaglavlje za izmene: server odbija zahteve bez njega (CSRF zastita)
        'X-Admin-Request': '1',
        ...(telo !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: telo !== undefined ? JSON.stringify(telo) : undefined,
    });
  } catch {
    throw new ApiError('Nema veze sa serverom.', 0);
  }
  if (res.status === 204) return undefined as T;
  const podaci = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && putanja !== '/login') naIstekluSesiju?.();
    throw new ApiError(podaci?.greska ?? 'Došlo je do greške.', res.status);
  }
  return podaci as T;
}

export type NoviVolonter = { naziv: string; email: string; lozinka: string; telefon?: string };
export type IzmenaVolontera = Partial<NoviVolonter>;

export type PodaciDogadjaja = {
  naziv: string;
  datum: string;
  ruta: Tacka[];
  slikaBase64?: string;
  slikaTip?: string;
};

export const api = {
  prijava: (sifra: string) => zahtev<{ ok: true }>('POST', '/login', { sifra }),
  odjava: () => zahtev<{ ok: true }>('POST', '/logout', {}),
  sesija: () => zahtev<{ ok: true }>('GET', '/me'),

  volonteri: () => zahtev<Volonter[]>('GET', '/volonteri'),
  dodajVolontera: (v: NoviVolonter) => zahtev<Volonter>('POST', '/volonteri', v),
  izmeniVolontera: (id: number, v: IzmenaVolontera) => zahtev<Volonter>('PUT', `/volonteri/${id}`, v),
  obrisiVolontera: (id: number) => zahtev<void>('DELETE', `/volonteri/${id}`),

  dogadjaji: () => zahtev<Dogadjaj[]>('GET', '/dogadjaji'),
  dogadjaj: (id: number) => zahtev<Dogadjaj>('GET', `/dogadjaji/${id}`),
  dodajDogadjaj: (d: PodaciDogadjaja) => zahtev<Dogadjaj>('POST', '/dogadjaji', d),
  izmeniDogadjaj: (id: number, d: Partial<PodaciDogadjaja>) => zahtev<Dogadjaj>('PUT', `/dogadjaji/${id}`, d),
  obrisiDogadjaj: (id: number) => zahtev<void>('DELETE', `/dogadjaji/${id}`),
};
