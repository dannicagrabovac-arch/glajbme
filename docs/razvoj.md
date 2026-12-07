# Razvoj

## Brzi start (Docker)

Potreban je samo Docker.

```bash
cp .env.example .env        # postavi JWT_SECRET i ADMIN_PASSWORD
docker compose up --build
```

`.env` u korenu mora imati dve obavezne vrednosti, inače `docker compose` odbija da krene:

```env
JWT_SECRET=<openssl rand -hex 32>
ADMIN_PASSWORD=<najmanje 12 znakova>
```

| Servis | Šta radi | Port na računaru |
|---|---|---|
| `db` | `postgres:19`, volumen `pgdata` | `127.0.0.1:5433` (`DB_PORT`) |
| `server` | Express + admin panel, volumen `uploads`; pri startu primeni migracije | `8080` (`SERVER_PORT`) |
| `app` | Expo (`npm start`, ngrok tunel), kod je mapiran iz `application/` | `8081` (`EXPO_PORT`) |

Redosled: `server` čeka zdravu bazu, a `app` zdrav server. QR kod za Expo Go je u logovima: `docker compose logs app --tail 40`. Ako ga ne možeš skenirati, u Expo Go unesi adresu `exps://...` iz reda `Metro:`.

Korisne komande:

```bash
docker compose build                 # samo izgradnja slika
docker compose up --build -d         # u pozadini
docker compose logs -f server
docker compose down                  # zaustavi, podaci ostaju
docker compose down -v               # zaustavi i obriši volumene (baza, slike, node_modules aplikacije)
```

Posle promene `application/package.json` treba osvežiti `node_modules` volumen: `docker compose down -v && docker compose up --build`.

## Promenljive okruženja

### Docker (`.env` u korenu)

| Promenljiva | Obavezno | Podrazumevano | Opis |
|---|---|---|---|
| `JWT_SECRET` | da | | Ključ za potpis korisničkih tokena |
| `ADMIN_PASSWORD` | da | | Šifra za `/admin`, najmanje 12 znakova |
| `SEED_DB` | ne | `false` | `true`: ubaci primer događaje ako ih nema |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | ne | `glajbme` | Baza. Izbegavaj `@ : / ? #` u lozinki |
| `SERVER_PORT`, `EXPO_PORT`, `DB_PORT` | ne | `8080`, `8081`, `5433` | Portovi na računaru |
| `JWT_EXPIRES_IN` | ne | `7d` | Trajanje korisničkog tokena |
| `ADMIN_COOKIE_SECURE` | ne | `false` | `true` samo iza HTTPS-a |
| `NGROK_AUTHTOKEN` | ne | | ngrok nalog za stabilniji tunel |

### Server (kontejner ili `server/.env`)

| Promenljiva | Opis |
|---|---|
| `DATABASE_URL` | Adresa baze. U Docker-u je sastavlja `docker-compose.yml` |
| `JWT_SECRET` | Obavezno |
| `PORT` | Port servera (8080) |
| `ADMIN_PASSWORD` | Obična admin šifra (hešuje se pri startu). Najmanje 12 znakova |
| `ADMIN_PASSWORD_HASH` | Gotov `bcrypt` hash, ima prednost nad `ADMIN_PASSWORD`. Pravi ga `npm run admin:hash` |
| `ADMIN_JWT_SECRET` | Poseban ključ za admin token (najmanje 32 znaka). Ako nije postavljen, izvodi se iz `JWT_SECRET` |
| `ADMIN_COOKIE_SECURE` | `true` kad se servira preko HTTPS-a |
| `SEED_DB` | Samo za Docker entrypoint |

Ako admin nije ispravno podešen, server radi dalje, a panel je isključen i u logu piše razlog (`[admin] panel je iskljucen: ...`).

## Rad bez Dockera (osim baze)

```bash
# server
cd server
cp .env.example .env              # promeni JWT_SECRET
npm install
npm run db:up                     # samo PostgreSQL u Dockeru (server/docker-compose.yml)
npm run db:migrate
npm run db:seed                   # opciono
npm run admin:hash                # admin šifra: nalepi dve linije u .env
npm run admin:build               # gradi panel u server/admin-dist
npm run dev                       # nodemon, http://localhost:8080

# aplikacija
cd application
npm install
npm start                         # expo start --tunnel ngrok
```

Tunel traži paket `@expo/ngrok` (`npm install --no-save @expo/ngrok`). Bez tunela radi i `npx expo start` ako su telefon i računar na istoj mreži.

### Skripte servera

| Skripta | Šta radi |
|---|---|
| `npm run dev` / `start` | Server sa nodemon-om / bez njega |
| `npm run db:up` / `db:down` | Pokreće i zaustavlja lokalnu bazu |
| `npm run db:migrate`, `db:generate`, `db:studio` | Prisma migracije, klijent, pregled podataka |
| `npm run db:seed`, `db:slika` | Primer podaci, slika događaja |
| `npm run admin:hash` | Pravi hash admin šifre |
| `npm run admin:build` | Gradi admin panel |

## Povezivanje aplikacije sa serverom

`application/src/lib/config.ts` određuje adresu servera ovim redom:

1. `EXPO_PUBLIC_API_URL`, ako je postavljen.
2. Isti host kao Metro (`hostUri`). Za `*.exp.direct` i ngrok koristi se `https`.
3. `http://localhost:8080`.

Telefon preko tunela vidi samo Metro, pa `application/metro.config.js` **prosleđuje `/api` i `/uploads` na server**. Adresa servera za to je `BACKEND_HOST` i `BACKEND_PORT` (podrazumevano `127.0.0.1:8080`, a u Dockeru `server:8080`).

## Provera koda

```bash
cd application && npx tsc --noEmit && npx expo lint
cd admin && npx tsc --noEmit && npm run build
```

## Pravila u kodu

- Imena u kodu su na srpskom, bez dijakritika (`dogadjaj`, `zahtev`).
- U **tekstu mobilne aplikacije i admin panela** piše se „dj“ umesto „đ“ (npr. „Dogadjaji“). Ostala slova (č, ć, š, ž) ostaju.
- Za nove Expo pakete koristi `npx expo install <paket>`, da se dobije verzija kompatibilna sa SDK-om.
- Slike idu kao base64 u JSON-u (`slikaBase64`, `slikaTip`), jer se multipart sa telefona pokazao nepouzdan.
