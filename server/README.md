# GlajbMe server

Express 5 + Prisma 7 + PostgreSQL 19 (Docker).

## Pokretanje

```bash
cp .env.example .env        # pa promeni JWT_SECRET
npm install
npm run db:up               # pokrece postgres u Dockeru
npm run db:migrate -- --name init
npm run db:seed             # opciono: 3 primer dogadjaja sa rutama
npm run db:slika -- 4 ./slika.jpg   # opciono: slika za dogadjaj (id, putanja)
npm run dev                 # http://localhost:8080
```

## Docker

Server se izgradi iz korena repozitorijuma (slika sadrži i admin panel). Najlakše je kroz `docker-compose.yml` u korenu (`docker compose up --build`), a podešavanja su promenljive okruženja: obavezni `JWT_SECRET` i `ADMIN_PASSWORD` (ili `ADMIN_PASSWORD_HASH`), opciono `ADMIN_JWT_SECRET`, `ADMIN_COOKIE_SECURE`, `JWT_EXPIRES_IN`, `SEED_DB`. Pri startu kontejner sam primeni migracije.

## Endpointi (`/api/v1`)

| Metod  | Putanja            | Auth             | Opis |
|--------|--------------------|------------------|------|
| POST   | `/korisnik`        | –                | Registracija trkaca (`naziv`, `email`, `lozinka`, `slika`? fajl ili `slikaBase64`). Uloga je uvek `MARATONAC`. Vraca `{ korisnik, token }` |
| POST   | `/korisnik/login`  | –                | Prijava (`email`, `lozinka`). Vraca `{ korisnik, token }` |
| GET    | `/korisnik/me`     | token            | Trenutno prijavljeni korisnik |
| GET    | `/korisnik/:id`    | –                | Jedan korisnik |
| PUT    | `/korisnik`        | token            | Izmena svojih podataka + `slika` (multipart ili `slikaBase64`). Uloga se ne menja |
| DELETE | `/korisnik/:id`    | token (svoj id)  | Brisanje svog naloga |
| GET    | `/dogadjaj`        | –                | Svi dogadjaji |
| GET    | `/dogadjaj/:id`    | –                | Jedan dogadjaj |

| POST   | `/zahtev`          | token, MARATONAC | Zahtev za pomoc: `dogadjajId`, `lat`, `lng`, `kilometar`? (ponovni poziv azurira lokaciju) |
| GET    | `/zahtev/moj?dogadjajId=` | token, MARATONAC | Moj aktivan zahtev (ili `null`) sa porukama volontera |
| DELETE | `/zahtev/:id`      | token, MARATONAC | Otkazivanje svog zahteva |
| GET    | `/zahtev?dogadjajId=` | token, VOLONTER | Svi neotkazani zahtevi na dogadjaju (sa telefonom trkaca) |
| POST   | `/zahtev/:id/poruka` | token, VOLONTER | Salje obavestenje trkacu: `tekst`. Status zahteva postaje `POSLATO` |

`telefon` se cuva pri registraciji/izmeni i vidi ga samo vlasnik naloga i volonter u zahtevu.

Token se salje u headeru: `Authorization: Bearer <token>`.
Uloge: `MARATONAC` (podrazumevano) i `VOLONTER`. Slike se serviraju na `/uploads/<ime>`.

## Slike dogadjaja (izvor)

- Beogradski maraton 2027: "Kalemegdan sunset, Belgrade" (Wikimedia Commons, CC BY-SA 2.0)
- Glajb Masper Run: "Knjaževsko-srpski teatar" u Kragujevcu (Wikimedia Commons, CC BY-SA 4.0)

## Admin panel (`/admin`)

React aplikacija (izvorni kod u `../admin`) koju servira Express na `/admin`. Samo admin pravi i menja
**volontere** i **dogadjaje** (i staze na mapi). Volontere vise ne moze da napravi niko drugi, a trkaci se i dalje registruju sami.

```bash
npm run admin:hash      # unesi admin sifru (najmanje 12 znakova); ispisuje dve linije za .env
                        # nalepi ih u .env: ADMIN_PASSWORD_HASH i ADMIN_JWT_SECRET, pa restartuj server
npm run admin:build     # gradi panel u server/admin-dist
npm run dev             # panel je na http://localhost:8080/admin
```

Za razvoj panela: `cd ../admin && npm run dev` (http://localhost:5173/admin/, API prosledjuje na port 8080).

**Bezbednost**
- U `.env` se cuva samo bcrypt hash sifre (`ADMIN_PASSWORD_HASH`), nikad sama sifra.
- Prijava je ogranicena na 5 neuspelih pokusaja na 15 minuta po IP adresi, uz kratko kasnjenje pri gresci.
- Token traje 2 sata, nosi poseban kljuc (`ADMIN_JWT_SECRET`) i cuva se u `httpOnly`, `SameSite=Strict` kolacicu (JavaScript ga ne moze procitati). Obican korisnicki token ne vazi za admin API.
- Izmene traze zaglavlje `X-Admin-Request`, JSON telo i isti `Origin` (zastita od CSRF).
- Svi ulazi se validiraju (`zod`): staza je niz validnih koordinata, slike se proveravaju i ogranicene su na 5 MB.
- Zaglavlja bezbednosti (`helmet`, CSP). HTTPS nije obavezan; kad se server servira preko HTTPS-a, postavi `ADMIN_COOKIE_SECURE=true`.

| Metod | Putanja (`/api/v1/admin`) | Opis |
|-------|---------------------------|------|
| POST  | `/login`, `/logout`       | Prijava sifrom, odjava |
| GET   | `/me`                     | Provera sesije |
| GET/POST | `/volonteri`           | Lista, dodavanje (`naziv`, `email`, `lozinka`, `telefon`?) |
| PUT/DELETE | `/volonteri/:id`     | Izmena (nova `lozinka` opciono), brisanje |
| GET/POST | `/dogadjaji`           | Lista, dodavanje (`naziv`, `datum`, `ruta`, `slikaBase64`?, `slikaTip`?) |
| GET/PUT/DELETE | `/dogadjaji/:id` | Jedan, izmena, brisanje |
