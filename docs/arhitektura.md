# Arhitektura

## Komponente

```mermaid
flowchart LR
    T["Trkač<br/>(Expo aplikacija)"] -- "REST + JWT" --> S["Express API<br/>/api/v1"]
    V["Volonter<br/>(Expo aplikacija)"] -- "REST + JWT" --> S
    A["Admin<br/>(React panel /admin)"] -- "REST + kolačić" --> S
    S <--> DB[("PostgreSQL<br/>Prisma 7")]
    S --- U["/uploads<br/>slike"]
    A -. "podloga mape" .-> M["OpenFreeMap"]
```

- **Server** (`server/`): jedan Express 5 proces. Servira API (`/api/v1`), slike (`/uploads`) i izgrađen admin panel (`/admin`).
- **Mobilna aplikacija** (`application/`): Expo / React Native. Trkač i volonter koriste istu aplikaciju, a ekran zavisi od uloge.
- **Admin panel** (`admin/`): React SPA. Gradi se u `server/admin-dist` i servira sa servera, pa je isti origin kao API (potrebno za kolačiće).
- **Baza**: PostgreSQL 19, pristup preko Prisma 7 sa `@prisma/adapter-pg`.

## Autentikacija

| Ko | Način | Detalji |
|---|---|---|
| Trkač, volonter | `Authorization: Bearer <JWT>` | Token `{ id, uloga }`, traje `JWT_EXPIRES_IN` (podrazumevano 7 dana) |
| Admin | `httpOnly` kolačić `admin_token` | Token `{ role: 'ADMIN' }`, audience `glajbme-admin`, 2 sata, uz CSRF zaštitu |

Dva sistema su odvojena: admin token ne važi na korisničkim rutama, i obrnuto.

## Tok pomoći

```mermaid
sequenceDiagram
    actor T as Trkač
    participant S as Server
    actor V as Volonter
    T->>S: POST /zahtev (lat, lng, kilometar)
    loop dok je zahtev aktivan, na 15 s
        T->>S: POST /zahtev (osvežena lokacija)
    end
    loop na 5 s
        V->>S: GET /zahtev?dogadjajId=
    end
    S-->>V: Zahtev (lokalno obaveštenje ako je do 1 km)
    V->>S: POST /zahtev/:id/poruka
    Note over S: status zahteva postaje POSLATO
    loop na 5 s
        T->>S: GET /zahtev/moj?dogadjajId=
    end
    S-->>T: Zahtev sa porukom (lokalno obaveštenje)
```

Nema WebSocket-a ni push servisa: aplikacija **periodično pita server** (polling), a obaveštenja pravi lokalno na uređaju.

## Struktura foldera

```
glajbme/
├── docker-compose.yml     baza + server + aplikacija
├── .env.example           podešavanja za Docker
├── docs/                  ova dokumentacija
├── application/           Expo aplikacija
│   └── src/{app,components,hooks,lib,constants}
├── admin/                 React admin panel (Vite)
│   └── src/{pages,api.ts,RutaMapa.tsx,...}
└── server/
    ├── prisma/            schema.prisma, migrations, seed.js, slika.js
    ├── scripts/           admin-hash.js
    └── src/{routes,controllers,middleware,adminConfig.js,app.js}
```

Server prati šemu **ruta -> kontroler**: `routes/*.js` vezuje putanje i middleware, `controllers/*.js` sadrži logiku. Greške iz async handlera hvata Express 5 i prosleđuje na zajednički handler u `app.js`.
