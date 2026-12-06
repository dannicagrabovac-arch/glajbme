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

## Endpointi (`/api/v1`)

| Metod  | Putanja            | Auth             | Opis |
|--------|--------------------|------------------|------|
| POST   | `/korisnik`        | –                | Registracija (`naziv`, `email`, `lozinka`, `uloga`?, `slika`? fajl). Vraca `{ korisnik, token }` |
| POST   | `/korisnik/login`  | –                | Prijava (`email`, `lozinka`). Vraca `{ korisnik, token }` |
| GET    | `/korisnik/me`     | token            | Trenutno prijavljeni korisnik |
| GET    | `/korisnik/:id`    | –                | Jedan korisnik |
| PUT    | `/korisnik`        | token            | Izmena svojih podataka + `slika` (multipart) |
| DELETE | `/korisnik/:id`    | token (svoj id)  | Brisanje svog naloga |
| GET    | `/dogadjaj`        | –                | Svi dogadjaji |
| GET    | `/dogadjaj/:id`    | –                | Jedan dogadjaj |
| POST   | `/dogadjaj`        | token, VOLONTER  | `naziv`, `datum` (ISO), `ruta` (JSON), `slika`? fajl |
| PUT    | `/dogadjaj/:id`    | token, VOLONTER  | Izmena: `naziv`?, `datum`?, `ruta`?, `slika`? (fajl) ili `slikaBase64` + `slikaTip` (JSON) |
| DELETE | `/dogadjaj/:id`    | token, VOLONTER  | Brisanje dogadjaja |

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
