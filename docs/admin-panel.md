# Admin panel

React 19 + TypeScript + Vite, `react-router-dom`, MapLibre GL sa [OpenFreeMap](https://openfreemap.org) podlogom (stil `liberty`, bez API ključa). Dostupan je na `/admin`, a servira ga isti Express server.

## Šta radi

- **Prijava** jednom šifrom (`ADMIN_PASSWORD`). Sesija traje 2 sata.
- **Volonteri** (`/volonteri`): lista, dodavanje, izmena i brisanje. Samo admin pravi volontere.
- **Događaji** (`/dogadjaji`): lista, dodavanje, izmena i brisanje, sa slikom događaja.
- **Uređivač staze** (`/dogadjaji/novi`, `/dogadjaji/:id`): staza se crta na mapi.

| Radnja na mapi | Efekat |
|---|---|
| Klik | Nova tačka na kraju staze |
| Prevlačenje tačke | Pomera tačku |
| Desni klik na tačku | Briše tačku |
| `Ctrl+Z` ili „Poništi“ | Poništava poslednju izmenu |
| „Obrni smer“ | Okreće redosled tačaka |
| „Zatvori krug“ | Dodaje prvu tačku na kraj |
| „Obriši sve“ | Briše celu stazu |

Staza mora imati bar 2 tačke (najviše 5000). Čuva se kao niz `{ lat, lng }`, isto što koristi aplikacija.

## Struktura

```
admin/src/
├── main.tsx, App.tsx     ulaz i rute (prijava, /, /volonteri, /dogadjaji, ...)
├── api.ts                pozivi ka /api/v1/admin (kolačić, X-Admin-Request)
├── pages/                Prijava, Home, Volonteri, Dogadjaji, UrednikDogadjaja
├── RutaMapa.tsx          MapLibre mapa i uređivanje tačaka
├── geo.ts, ui.tsx        pomoćne funkcije i komponente
└── styles.css            izgled (usklađen sa aplikacijom)
```

## Razvoj

```bash
cd admin
npm install
npm run dev          # http://localhost:5173/admin/ (proxy /api i /uploads na :8080)
npm run build        # tsc + vite build, izlaz u server/admin-dist
```

U razvoju Vite prosleđuje `/api` i `/uploads` na server (port 8080), pa je kolačić isti „origin“. Server mora raditi i imati podešen admin ([Razvoj](razvoj.md#promenljive-okruženja)). Docker slika servera sama gradi panel, a bez Dockera to radi `npm run admin:build` u `server/`.

## Napomene

- MapLibre radnu nit učitava preko `?worker&url` i `setWorkerUrl` (u suprotnom je mapa crna). CSP na serveru zato dozvoljava `blob:` i `https://tiles.openfreemap.org`.
- Mapa uvek koristi svetli stil (tamni OpenFreeMap stil je previše taman za crtanje).
