# Baza podataka

PostgreSQL 19, Prisma 7. Šema je u `server/prisma/schema.prisma`, a klijent se generiše u `server/src/generated/prisma` (nije u gitu, pravi ga `postinstall`). Konekcija je u `DATABASE_URL`, a čita je `prisma.config.js`.

```mermaid
erDiagram
    KORISNIK ||--o{ ZAHTEV_ZA_POMOC : "traži"
    DOGADJAJ ||--o{ ZAHTEV_ZA_POMOC : "na stazi"
    ZAHTEV_ZA_POMOC ||--o{ PORUKA : "ima"
    KORISNIK ||--o{ PORUKA : "piše"
```

## Modeli

| Model (tabela) | Polja | Napomena |
|---|---|---|
| `Korisnik` (`korisnici`) | `id`, `naziv`, `email` (unique), `lozinka` (bcrypt), `uloga`, `slika?`, `telefon?`, `createdAt`, `updatedAt` | `uloga`: `MARATONAC` (podrazumevano) ili `VOLONTER` |
| `Dogadjaj` (`dogadjaji`) | `id`, `naziv`, `datum`, `slika?`, `ruta` (JSON) | `ruta` je niz `{ "lat": 44.81, "lng": 20.46 }` |
| `ZahtevZaPomoc` (`zahtevi_za_pomoc`) | `id`, `korisnikId`, `dogadjajId`, `lat`, `lng`, `kilometar?`, `status` | Indeks na `(dogadjajId, status)` |
| `Poruka` (`poruke`) | `id`, `zahtevId`, `autorId`, `tekst` | Odgovor volontera u okviru zahteva |

`StatusZahteva`: `NOV` (tek poslat), `POSLATO` (volonter je odgovorio), `OTKAZAN` (trkač otkazao).

Sve veze su sa `onDelete: Cascade`: brisanje korisnika briše njegove zahteve i poruke, a brisanje događaja briše njegove zahteve.

Slike se **ne čuvaju u bazi**, već kao fajlovi u `server/uploads`. U bazi je samo putanja (`/uploads/<ime>`).

## Migracije

```bash
cd server
npm run db:migrate -- --name <ime>   # nova migracija u razvoju
npx prisma migrate deploy            # primena postojećih (radi i Docker kontejner pri startu)
npm run db:studio                    # pregled podataka
```

## Seed i pomoćne skripte

- `npm run db:seed`: ubacuje 3 primer događaja sa rutama kroz Beograd. Ne radi ništa ako događaji već postoje. U Dockeru se uključuje sa `SEED_DB=true`.
- `npm run db:slika -- <id događaja> <putanja do slike>`: postavlja sliku događaja iz komandne linije (slika se kopira u `uploads`).
