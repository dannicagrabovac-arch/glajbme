<div align="center">

<img src="application/assets/images/logo.png" alt="GlajbMe logo" width="128" height="128" />

# GlajbMe

**Pametna pratnja za maratonce. Pomoć stiže tamo gde je trkaču potrebna.**

Mobilna aplikacija koja povezuje trkače i volontere na trci: trkač jednim dodirom traži pomoć sa tačne lokacije na stazi, a najbliži volonter je odmah obavešten.

<br />

![Expo](https://img.shields.io/badge/Expo-58-11a0db?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-6fc055?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-11a0db?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-6fc055?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-19-11a0db?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-6fc055?style=for-the-badge&logo=prisma&logoColor=white)

</div>

---

## Šta je GlajbMe

Na dugim trkama, poput maratona, trkač koji ostane bez snage, povredi se ili se izgubi često nema kako brzo da stigne do pomoći, a organizatori ne znaju gde se on nalazi. GlajbMe je napravljen da to promeni.

**Cilj aplikacije je da poveća sigurnost učesnika maratona** tako što:

- trkaču daje jasnu sliku trke (tempo, pređeno i preostalo) i ohrabrenje na putu,
- mu omogućava da jednim dodirom pozove pomoć, uz deljenje uživo lokacije sa staze,
- volonterima pokazuje na mapi ko traži pomoć i koliko je daleko,
- zatvara krug: volonter šalje trkaču poruku da pomoć stiže.

Aplikacija je nastala za **Beogradski maraton**, ali radi za bilo koju stazu: događaj je samo naziv, datum i niz tačaka rute.

## Kako izgleda upotreba

### Za trkača

1. Napravi nalog kao **Trkač** i izabere događaj.
2. Na mapi vidi stazu, svoju poziciju, vreme, tempo, pređenu i preostalu razdaljinu, kao i savete na putu.
3. Na svaku **četvrtinu staze** stiže obaveštenje sa podrškom i brojem preostalih kilometara.
4. Ako mu zatreba pomoć, dodirne dugme i njegova lokacija se **u realnom vremenu** deli sa volonterima.
5. Kad volonter odgovori, stiže mu **obaveštenje** sa porukom.

### Za volontera

1. Napravi nalog kao **Volonter** i izabere događaj na kome pomaže.
2. Na mapi vidi stazu i **crvene oznake** trkača koji traže pomoć.
3. Kad je trkač u njegovoj blizini (do 1 km), stiže mu **obaveštenje**.
4. Otvori zahtev, vidi ime i telefon trkača i jednim dodirom šalje obaveštenje da pomoć stiže.

## Funkcije

| | |
|---|---|
| **Praćenje trke** | Vreme, tempo, pređeno i preostalo (GPS), pauza, napredak po ruti |
| **Pomoć jednim dodirom** | Zahtev sa tačnom lokacijom, koja se osvežava dok zahtev traje |
| **Mapa uživo** | Staza, pozicija trkača i zahtevi za pomoć (svetla i tamna tema) |
| **Obaveštenja** | Svaka četvrtina staze, trkač u blizini, odgovor volontera |
| **Događaji sa slikama** | Lista trka sa naslovnom slikom, datumom i dužinom staze |
| **Nalozi i profil** | Registracija trkača u koracima, profilna slika, brisanje naloga |
| **Admin panel** | Web panel na `/admin`: volonteri i događaji, staza se iscrtava klikom na mapu |
| **Moderan izgled** | Mekane animacije, tamni režim, jedinstven plavo-zeleni identitet |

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
- [PostgreSQL](https://www.postgresql.org) 19 u Docker-u i [Prisma](https://www.prisma.io) 7 ORM
- JWT prijava i `bcrypt` za lozinke, `multer` za slike, uloge `MARATONAC` i `VOLONTER`

## Arhitektura

```mermaid
flowchart LR
    T["Trkač<br/>(Expo aplikacija)"] -- "lokacija, zahtev za pomoć" --> S["Express API<br/>/api/v1"]
    V["Volonter<br/>(Expo aplikacija)"] -- "zahtevi, obaveštenja" --> S
    S <--> DB[("PostgreSQL<br/>Prisma")]
    S --- U["/uploads<br/>slike"]
```

Aplikacija periodično (na 5 sekundi) osvežava zahteve i poruke, a obaveštenja se prikazuju lokalno na uređaju.

## Struktura projekta

```
glajbme/
├── application/          Expo / React Native aplikacija
│   ├── assets/           logo (GlajbLogo.svg) i slike
│   └── src/
│       ├── app/          ekrani (prijava, događaji, podešavanja ...)
│       ├── components/   UI komponente i mapa
│       ├── hooks/        praćenje trke, lokacija, obaveštenja
│       └── lib/          API klijent, autentikacija, pomoćne funkcije
├── admin/                React admin panel (servira ga server na /admin)
└── server/               Express + Prisma backend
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
- **Aplikacija:** QR kod za Expo Go je u logovima: `docker compose logs -f app`.
- Migracije baze se primenjuju same pri svakom pokretanju. Sa `SEED_DB=true` se ubacuju primer događaji.
- Slike i baza se čuvaju u Docker volumenima (`uploads`, `pgdata`), pa ostaju posle restarta. `docker compose down -v` ih briše.
- Sva podešavanja (šifra, portovi, baza) su u `.env`, a spisak je u [`.env.example`](.env.example).
- Aplikacija radi u razvojnom režimu: izmene u `application/` se odmah vide. Posle promene `package.json` pokreni
  `docker compose down -v && docker compose up --build`.

Bez Docker-a, korak po korak:

### Ručno

Potrebni su **Node.js**, **Docker** i telefon sa aplikacijom [Expo Go](https://expo.dev/go) (ili emulator).

### 1. Server

```bash
cd server
cp .env.example .env          # promeni JWT_SECRET
npm install
npm run db:up                 # PostgreSQL u Docker-u
npm run db:migrate
npm run db:seed               # opciono: primer događaji sa rutama
npm run admin:hash            # admin šifra za panel (vidi dole)
npm run admin:build           # gradi admin panel
npm run dev                   # http://localhost:8080
```

Admin panel: `npm run admin:hash` (unesi šifru, nalepi dve linije u `.env`), pa `npm run admin:build`; panel je na `http://localhost:8080/admin`.
Volontere i događaje pravi isključivo admin, a trkači se registruju sami u aplikaciji.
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

## Napomene

- Obaveštenja su lokalna i rade dok je aplikacija otvorena ili tek spuštena u pozadinu. Za obaveštenja kad je aplikacija zatvorena potrebni su push servis i „development build“.
- Ikona aplikacije se vidi tek u pravom buildu, ne u Expo Go.
- Projekat je u aktivnom razvoju.

## Licenca

Pogledaj fajl [LICENSE](LICENSE).

<div align="center">

<sub>Napravljeno sa željom da svaki trkač stigne do cilja.</sub>

</div>
