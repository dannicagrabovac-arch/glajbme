<div align="center">

<img src="application/assets/images/logo.png" alt="GlajbMe logo" width="128" height="128" />

# GlajbMe

**Pametna pratnja za maratonce. Pomoć stiže tamo gde je trkaču potrebna.**

Mobilna aplikacija koja povezuje trkače i volontere na trci: trkač jednim dodirom traži pomoć sa tačne lokacije na stazi, a volonteri je vide na mapi i odgovaraju. Događaje i volontere vodi organizator kroz web admin panel.

<br />

![Expo](https://img.shields.io/badge/Expo-58-11a0db?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-6fc055?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-11a0db?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-6fc055?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-19-11a0db?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-6fc055?style=for-the-badge&logo=prisma&logoColor=white)
![React](https://img.shields.io/badge/React_Admin-19-11a0db?style=for-the-badge&logo=react&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-6fc055?style=for-the-badge&logo=docker&logoColor=white)

</div>

---

## Šta je GlajbMe

Na dugim trkama, poput maratona, trkač koji ostane bez snage, povredi se ili se izgubi često nema kako brzo da stigne do pomoći, a organizatori ne znaju gde se on nalazi. GlajbMe je napravljen da to promeni.

**Cilj aplikacije je da poveća sigurnost učesnika maratona** tako što:

- trkaču daje jasnu sliku trke (tempo, pređeno i preostalo) i ohrabrenje na putu,
- mu omogućava da jednim dodirom pozove pomoć, uz deljenje uživo lokacije sa staze,
- volonterima pokazuje na mapi ko traži pomoć i koliko je daleko,
- zatvara krug: volonter šalje trkaču poruku da pomoć stiže,
- organizatoru daje admin panel u kome sam pravi događaje, crta staze i dodaje volontere.

Aplikacija je nastala za **Beogradski maraton**, ali radi za bilo koju stazu: događaj je samo naziv, datum, slika i niz tačaka rute.

## Tri uloge

| Uloga | Gde radi | Kako dobija nalog |
|---|---|---|
| **Trkač** | Mobilna aplikacija | Sam se registruje u aplikaciji |
| **Volonter** | Mobilna aplikacija | Nalog mu pravi **isključivo admin** (nema samoregistracije) |
| **Admin** | Web panel na `/admin` | Jedna šifra, koja se postavlja pri pokretanju servera |

## Kako izgleda upotreba

### Za trkača

1. Registruje se u koracima: ime i email, lozinka, profilna slika (može da se preskoči) i telefon. Na svakom koraku može da se vrati nazad.
2. Izabere događaj iz liste (sa naslovnom slikom, datumom i dužinom staze).
3. Na mapi vidi stazu, svoju poziciju, vreme, tempo, pređenu i preostalu razdaljinu, kao i savete na putu.
4. Na svaku **četvrtinu staze** stiže obaveštenje sa podrškom i brojem preostalih kilometara.
5. Ako mu zatreba pomoć, dodirne dugme i njegova lokacija se **u realnom vremenu** deli sa volonterima.
6. Kad volonter odgovori, stiže mu **obaveštenje** sa porukom.

### Za volontera

1. Prijavi se nalogom koji mu je napravio admin i izabere događaj na kome pomaže.
2. Na mapi vidi stazu i **crvene oznake** trkača koji traže pomoć.
3. Kad je trkač u njegovoj blizini (do 1 km), stiže mu **obaveštenje**.
4. Otvori zahtev, vidi ime i telefon trkača i jednim dodirom šalje obaveštenje da pomoć stiže.

### Za admina

1. Otvori `/admin` i unese admin šifru.
2. Bira između **volontera** (lista, dodavanje, izmena, brisanje) i **događaja**.
3. Za događaj unese naziv, datum i sliku, pa **klikom na mapu postavlja tačke staze**. Tačke se povezuju u liniju i mogu da se pomeraju i brišu.

## Funkcije

| | |
|---|---|
| **Praćenje trke** | Vreme, tempo, pređeno i preostalo (GPS), pauza, napredak po ruti |
| **Pomoć jednim dodirom** | Zahtev sa tačnom lokacijom, koja se osvežava dok zahtev traje |
| **Mapa uživo** | Staza, pozicija trkača i zahtevi za pomoć (svetla i tamna tema) |
| **Obaveštenja** | Svaka četvrtina staze, trkač u blizini, odgovor volontera |
| **Događaji sa slikama** | Lista trka sa naslovnom slikom, datumom i dužinom staze |
| **Nalozi i profil** | Registracija trkača u koracima, profilna slika, promena slike, brisanje naloga |
| **Admin panel** | React web panel: volonteri i događaji, crtanje staze na OpenFreeMap mapi (bez API ključa) |
| **Docker** | Baza, server i aplikacija se podižu jednom komandom |
| **Moderan izgled** | Mekane animacije, tamni režim, jedinstven plavo-zeleni identitet, font Lato |

## Tehnologije

**Aplikacija** (`application/`)

- [Expo](https://expo.dev) SDK 58 i [React Native](https://reactnative.dev) 0.88, TypeScript
- [Expo Router](https://docs.expo.dev/router/introduction) za navigaciju po fajlovima
- `react-native-maps` za mapu i rutu, `expo-location` za GPS
- `expo-notifications` za lokalna obaveštenja
- `react-native-reanimated` za animacije, `expo-image` i `expo-linear-gradient` za izgled
- `expo-secure-store` za bezbedno čuvanje prijave

**Server** (`server/`)

- [Express](https://expressjs.com) 5 REST API (`/api/v1`)
- [PostgreSQL](https://www.postgresql.org) 19 i [Prisma](https://www.prisma.io) 7 ORM
- JWT prijava i `bcrypt` za lozinke, `zod` za proveru unosa
- `helmet`, ograničenje pokušaja prijave i slike čuvane u `/uploads`

**Admin panel** (`admin/`)

- [React](https://react.dev) 19, [Vite](https://vite.dev) i TypeScript
- [MapLibre GL](https://maplibre.org) sa [OpenFreeMap](https://openfreemap.org) podlogom
- Prijava šifrom kroz `httpOnly` kolačić, CSRF zaštita, sesija od 2 sata

**Okruženje**

- Docker i Docker Compose (baza, server sa panelom, Expo aplikacija)

## Arhitektura

```mermaid
flowchart LR
    T["Trkač<br/>(Expo aplikacija)"] -- "lokacija, zahtev za pomoć" --> S["Express API<br/>/api/v1"]
    V["Volonter<br/>(Expo aplikacija)"] -- "zahtevi, odgovori" --> S
    A["Admin<br/>(React panel /admin)"] -- "volonteri, događaji, staze" --> S
    S <--> DB[("PostgreSQL<br/>Prisma")]
    S --- U["/uploads<br/>slike"]
    A -. "podloga mape" .-> M["OpenFreeMap"]
```

Aplikacija periodično osvežava podatke (volonter zahteve na 5 sekundi, trkač poruke), a obaveštenja se prikazuju lokalno na uređaju.

### Tok pomoći

```mermaid
sequenceDiagram
    actor T as Trkač
    participant S as Server
    actor V as Volonter
    T->>S: Zahtev za pomoć (lokacija, kilometar)
    loop na 5 sekundi
        V->>S: Lista zahteva za događaj
    end
    S-->>V: Zahtev trkača (obaveštenje ako je do 1 km)
    V->>S: Poruka "pomoć stiže"
    S-->>T: Poruka stiže pri sledećem osvežavanju
    Note over T: Lokalno obaveštenje
```

### Model podataka

```mermaid
erDiagram
    KORISNIK ||--o{ ZAHTEV_ZA_POMOC : "traži"
    DOGADJAJ ||--o{ ZAHTEV_ZA_POMOC : "na stazi"
    ZAHTEV_ZA_POMOC ||--o{ PORUKA : "ima"
    KORISNIK ||--o{ PORUKA : "piše"
    KORISNIK {
        int id
        string naziv
        string email
        enum uloga "MARATONAC ili VOLONTER"
        string slika
        string telefon
    }
    DOGADJAJ {
        int id
        string naziv
        datetime datum
        string slika
        json ruta "niz tačaka lat,lng"
    }
    ZAHTEV_ZA_POMOC {
        int id
        float lat
        float lng
        float kilometar
        enum status "NOV, POSLATO, OTKAZAN"
    }
    PORUKA {
        int id
        string tekst
    }
```

### Izvoz i učitavanje baze

U folderu [`baza/`](baza/) nalaze se izvezena PostgreSQL baza ([`glajbme.sql`](baza/glajbme.sql)) i [opis baze](baza/opis_baze.md) (ER dijagram, tabele i veze).

Fajl `glajbme.sql` pravi samo tabele, ne i samu bazu, pa prvo napravi praznu bazu, pa u nju učitaj fajl.

Sa Docker-om (kontejner `glajbme-postgres`):

```bash
docker exec glajbme-postgres psql -U glajbme -d postgres -c "CREATE DATABASE glajbme_test"
docker exec -i glajbme-postgres psql -U glajbme -d glajbme_test < baza/glajbme.sql
```

Sa lokalno instaliranim PostgreSQL-om:

```bash
createdb -U glajbme glajbme
psql -U glajbme -d glajbme -f baza/glajbme.sql
```

Provera (treba da se vidi svih 5 tabela):

```bash
docker exec glajbme-postgres psql -U glajbme -d glajbme_test -c '\dt'
```

Novi izvoz trenutne baze:

```bash
docker exec glajbme-postgres pg_dump -U glajbme -d glajbme --no-owner --no-privileges > baza/glajbme.sql
```

## Struktura projekta

```
glajbme/
├── docker-compose.yml    baza + server + aplikacija jednom komandom
├── .env.example          podešavanja za Docker (JWT_SECRET, ADMIN_PASSWORD ...)
├── application/          Expo / React Native aplikacija
│   ├── Dockerfile        razvojna slika (npm start)
│   ├── assets/           logo (GlajbLogo.svg), slike i fontovi
│   └── src/
│       ├── app/          ekrani (prijava, događaji, podešavanja ...)
│       ├── components/   UI komponente i mapa
│       ├── hooks/        praćenje trke, lokacija, obaveštenja
│       └── lib/          API klijent, autentikacija, pomoćne funkcije
├── baza/                 izvezena baza (glajbme.sql) i opis baze
├── admin/                React admin panel (gradi se i servira sa servera na /admin)
└── server/               Express + Prisma backend
    ├── Dockerfile        slika servera sa ugrađenim admin panelom
    ├── prisma/           šema, migracije, seed
    └── src/              rute, kontroleri, middleware
```

## Pokretanje jednom komandom (Docker)

Potreban je samo **Docker**. Podiže bazu, server sa admin panelom i Expo aplikaciju:

```bash
cp .env.example .env        # postavi JWT_SECRET (npr. openssl rand -hex 32) i ADMIN_PASSWORD (najmanje 12 znakova)
docker compose up --build
```

- **Server i API:** `http://localhost:8080`, **admin panel:** `http://localhost:8080/admin` (šifra je `ADMIN_PASSWORD`).
- **Aplikacija:** QR kod za Expo Go je u logovima (`docker compose logs app --tail 40`). Ako ga ne možeš skenirati, u Expo Go unesi adresu `exps://...` iz reda `Metro:`.
- Migracije baze se primenjuju same pri svakom pokretanju. Sa `SEED_DB=true` se ubacuju primer događaji.
- Slike i baza se čuvaju u Docker volumenima (`uploads`, `pgdata`), pa ostaju posle restarta. `docker compose down -v` ih briše.
- Sva podešavanja (šifra, portovi, baza) su u `.env`, a spisak je u [`.env.example`](.env.example).
- Aplikacija radi u razvojnom režimu: izmene u `application/` se odmah vide. Posle promene `package.json` pokreni
  `docker compose down -v && docker compose up --build`.
- Samo izgradnja slika: `docker compose build`.

## Ručno pokretanje (bez Docker-a za server)

Potrebni su **Node.js**, **Docker** (samo za bazu) i telefon sa aplikacijom [Expo Go](https://expo.dev/go) (ili emulator).

### 1. Server

```bash
cd server
cp .env.example .env          # promeni JWT_SECRET
npm install
npm run db:up                 # PostgreSQL u Docker-u
npm run db:migrate
npm run db:seed               # opciono: primer događaji sa rutama
npm run admin:hash            # admin šifra za panel (unesi šifru, nalepi dve linije u .env)
npm run admin:build           # gradi admin panel
npm run dev                   # http://localhost:8080
```

Admin panel je na `http://localhost:8080/admin`. Volontere i događaje pravi isključivo admin, a trkači se registruju sami u aplikaciji.
Slika događaja se može postaviti u panelu ili komandom `npm run db:slika -- <id događaja> <putanja do slike>`.
Spisak endpointa je u [`server/README.md`](server/README.md).

### 2. Aplikacija

```bash
cd application
npm install
npm start                     # expo start --tunnel ngrok
```

Skeniraj QR kod u Expo Go. Za tunel je potreban paket `@expo/ngrok`
(`npm install --no-save @expo/ngrok`). Ako telefon i računar nisu na istoj mreži, koristi tunel,
a inače može i običan `npx expo start`.

Metro u razvoju prosleđuje `/api` i `/uploads` na server (port 8080), pa aplikacija radi i preko tunela bez dodatnog podešavanja.
Ako server radi na drugoj adresi, postavi `EXPO_PUBLIC_API_URL`.

## Dokumentacija

Tehnička dokumentacija je u folderu [`docs/`](docs/README.md): [razvoj](docs/razvoj.md), [arhitektura](docs/arhitektura.md), [API](docs/api.md), [baza](docs/baza.md), [mobilna aplikacija](docs/aplikacija.md), [admin panel](docs/admin-panel.md) i [bezbednost](docs/bezbednost.md).

## Napomene

- Obaveštenja su lokalna i rade dok je aplikacija otvorena ili tek spuštena u pozadinu. Za obaveštenja kad je aplikacija zatvorena potrebni su push servis i „development build“.
- Expo Go ne mora da sadrži sve native module: ako `expo-notifications` nije dostupan, aplikacija radi dalje, samo bez obaveštenja. Za sve funkcije koristi „development build“.
- Ikona aplikacije se vidi tek u pravom buildu, ne u Expo Go.
- Admin panel je podešen za HTTP (razvoj). Iza HTTPS-a postavi `ADMIN_COOKIE_SECURE=true`.
- Projekat je u aktivnom razvoju.

## Licenca

Pogledaj fajl [LICENSE](LICENSE).

<div align="center">

<sub>Napravljeno sa željom da svaki trkač stigne do cilja.</sub>

</div>
