# GlajbMe server

Express 5 + Prisma 7 + PostgreSQL 19 (Docker).

## Pokretanje

```bash
cp .env.example .env        # pa promeni JWT_SECRET
npm install
npm run db:up               # pokrece postgres u Dockeru
npm run db:migrate -- --name init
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
| DELETE | `/dogadjaj/:id`    | token, VOLONTER  | Brisanje dogadjaja |

Token se salje u headeru: `Authorization: Bearer <token>`.
Uloge: `MARATONAC` (podrazumevano) i `VOLONTER`. Slike se serviraju na `/uploads/<ime>`.
