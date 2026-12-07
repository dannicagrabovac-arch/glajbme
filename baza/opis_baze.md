# GlajbMe: opis relacione baze

Sistem: PostgreSQL. Sema je definisana u `server/prisma/schema.prisma`.
Fajl `glajbme.sql` u ovom folderu je izvoz cele baze (struktura) i moze da se uveze komandom:

```bash
psql -U glajbme -d glajbme -f glajbme.sql
```

## ER dijagram

```mermaid
erDiagram
    KORISNICI ||--o{ ZAHTEVI_ZA_POMOC : "salje"
    DOGADJAJI ||--o{ ZAHTEVI_ZA_POMOC : "ima"
    ZAHTEVI_ZA_POMOC ||--o{ PORUKE : "sadrzi"
    KORISNICI ||--o{ PORUKE : "pise"

    KORISNICI {
        int id PK
        string naziv
        string email UK
        string lozinka
        enum uloga "MARATONAC | VOLONTER"
        string slika
        string telefon
        timestamp createdAt
        timestamp updatedAt
    }
    DOGADJAJI {
        int id PK
        string naziv
        timestamp datum
        string slika
        json ruta "niz koordinata lat/lng"
        timestamp createdAt
        timestamp updatedAt
    }
    ZAHTEVI_ZA_POMOC {
        int id PK
        int korisnikId FK
        int dogadjajId FK
        float lat
        float lng
        float kilometar
        enum status "NOV | POSLATO | OTKAZAN"
        timestamp createdAt
        timestamp updatedAt
    }
    PORUKE {
        int id PK
        int zahtevId FK
        int autorId FK
        string tekst
        timestamp createdAt
    }
```

## Tabele

### korisnici
Svi korisnici aplikacije. Uloga (`uloga`) odredjuje da li je korisnik maratonac ili volonter.

| Kolona | Tip | Opis |
|---|---|---|
| id | integer, PK | automatski broj |
| naziv | text | ime korisnika |
| email | text, UNIQUE | mora biti jedinstven |
| lozinka | text | sifrovana (hash) lozinka |
| uloga | enum | `MARATONAC` (podrazumevano) ili `VOLONTER` |
| slika | text, null | putanja do slike |
| telefon | text, null | broj telefona |
| createdAt, updatedAt | timestamp | vreme kreiranja / izmene |

### dogadjaji
Maratoni (dogadjaji) sa rutom.

| Kolona | Tip | Opis |
|---|---|---|
| id | integer, PK | |
| naziv | text | naziv dogadjaja |
| datum | timestamp | datum odrzavanja |
| slika | text, null | slika dogadjaja |
| ruta | jsonb | niz koordinata, npr. `[{"lat":44.81,"lng":20.46}]` |
| createdAt, updatedAt | timestamp | |

### zahtevi_za_pomoc
Maratonac trazi pomoc na stazi; volonter vidi lokaciju.

| Kolona | Tip | Opis |
|---|---|---|
| id | integer, PK | |
| korisnikId | integer, FK -> korisnici.id | ko trazi pomoc |
| dogadjajId | integer, FK -> dogadjaji.id | na kom dogadjaju |
| lat, lng | double | lokacija maratonca |
| kilometar | double, null | predjeni kilometri |
| status | enum | `NOV` (podrazumevano), `POSLATO`, `OTKAZAN` |
| createdAt, updatedAt | timestamp | |

Indeks na (`dogadjajId`, `status`) ubrzava prikaz zahteva po dogadjaju.

### poruke
Obavestenja koja volonter salje maratoncu u okviru zahteva.

| Kolona | Tip | Opis |
|---|---|---|
| id | integer, PK | |
| zahtevId | integer, FK -> zahtevi_za_pomoc.id | uz koji zahtev |
| autorId | integer, FK -> korisnici.id | ko je poslao |
| tekst | text | sadrzaj poruke |
| createdAt | timestamp | |

### _prisma_migrations
Interna tabela alata Prisma (evidencija migracija). Ne koristi se u aplikaciji.

## Veze

- Jedan korisnik moze imati vise zahteva za pomoc (1 : N).
- Jedan dogadjaj moze imati vise zahteva za pomoc (1 : N).
- Jedan zahtev moze imati vise poruka (1 : N).
- Jedan korisnik (volonter) moze napisati vise poruka (1 : N).
- Svi strani kljucevi imaju `ON DELETE CASCADE`: brisanjem korisnika ili dogadjaja brisu se i vezani zahtevi i poruke.
