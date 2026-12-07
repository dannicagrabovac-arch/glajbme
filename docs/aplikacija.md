# Mobilna aplikacija

Expo SDK 58, React Native 0.88, TypeScript, Expo Router (rute iz fajlova, `typedRoutes`).

## Ekrani i navigacija

Dve grupe ruta, a čuvar u `_layout.tsx` prebacuje korisnika prema stanju prijave:

```mermaid
flowchart TD
    A["Pokretanje"] --> B{"Prijavljen?"}
    B -- "ne" --> P["(auth)/prijava"]
    P --> R["registracija<br/>ime i email"] --> L["lozinka"] --> S["profilna-slika<br/>(može da se preskoči)"] --> TE["telefon"]
    B -- "da" --> H["(app)/index<br/>lista događaja"]
    TE --> H
    H --> D["(app)/dogadjaj/[id]"]
    D -- "MARATONAC" --> TR["TrkacEkran"]
    D -- "VOLONTER" --> VO["VolonterEkran"]
    H --> PO["podesavanja"] --> SL["slika"]
```

| Fajl | Namena |
|---|---|
| `app/(auth)/prijava.tsx` | Prijava. Volonter se prijavlja nalogom koji mu je napravio admin |
| `app/(auth)/registracija.tsx`, `lozinka.tsx`, `profilna-slika.tsx`, `telefon.tsx` | Registracija trkača u koracima, svaki sa dugmetom za nazad. Uloga je uvek trkač |
| `app/(app)/index.tsx` | Lista događaja sa slikom, datumom i dužinom staze |
| `app/(app)/dogadjaj/[id].tsx` | Bira ekran prema ulozi: `TrkacEkran` ili `VolonterEkran` |
| `app/(app)/podesavanja.tsx`, `slika.tsx` | Podešavanja, promena slike, odjava, brisanje naloga |

## Ekran trkača (`components/TrkacEkran.tsx`)

- Prati trku preko `use-run-tracker`: vreme, pređeno, preostalo, brzina i tempo, pauza.
- Dugme za pomoć šalje `POST /zahtev`. Dok je zahtev aktivan, lokacija se ponovo šalje na **15 s**.
- `GET /zahtev/moj` se poziva na **5 s**, da se vide odgovori volontera.
- Savet na putu se osvežava na 30 s.

## Ekran volontera (`components/VolonterEkran.tsx`)

- Zahtevi se osvežavaju na **5 s** (`GET /zahtev?dogadjajId=`).
- Mapa prikazuje stazu i crvene oznake trkača. Zahtev se otvara u donjem panelu (`map/Sheet.tsx`) sa imenom, telefonom i dugmetom za slanje obaveštenja.

## Hookovi (`src/hooks`)

| Hook | Namena |
|---|---|
| `use-location` | GPS pozicija (`expo-location`), tačnost i razmak merenja prema potrebi |
| `use-run-tracker` | Pređena razdaljina i tempo duž rute. Pozicija dalja od **400 m** od rute se ne računa kao napredak |
| `use-poll` | Poziva funkciju odmah, pa na zadati interval. Greške mreže se ignorišu |
| `use-cetvrtine` | Obaveštenje na 25%, 50%, 75% i 100% staze. Prvo merenje samo postavlja polaznu tačku |
| `use-pomoc-u-blizini` | Obaveštenje volonteru kad je trkač koji traži pomoć **do 1 km** (`RADIJUS_BLIZINE_M`) |
| `use-poruke-volontera` | Obaveštenje trkaču kad stigne nova poruka volontera |
| `use-theme`, `use-color-scheme` | Svetla i tamna tema |

## Obaveštenja (`lib/obavestenja.ts`)

Obaveštenja su **lokalna** (nema push servisa), pa rade dok je aplikacija otvorena ili tek u pozadini. `expo-notifications` se učitava tek kad zatreba i u `try/catch`: ako native modul nije dostupan (npr. Expo Go bez `ExpoApplication`), aplikacija radi dalje bez obaveštenja. Za sve funkcije potreban je „development build“.

## Povezanost sa serverom

- `lib/api.ts`: tipovi i sve pozive ka serveru (`api.prijava`, `api.trazimPomoc`, ...). Greške su `ApiError` sa statusom, a 401 sa tokenom poziva odjavu.
- `lib/auth.tsx`: `AuthProvider`, token se čuva u `expo-secure-store`.
- `lib/config.ts`: adresa servera, vidi [Razvoj](razvoj.md#povezivanje-aplikacije-sa-serverom).
- `lib/geo.ts`: haversine razdaljina, dužina rute, formatiranje vremena, tempa i kilometara.

## Izgled

- Boje i fontovi su u `constants/theme.ts`. Font je **Lato 2.0** iz `assets/fonts` (Regular, Bold, Black); stariji Lato iz Google Fonts-a nema slova č i đ.
- Komponente: `components/ui/*` (`Button`, `Input`, `Avatar`, `Badge`, `PressableScale`, ...), `AuthLayout`, mapa u `components/map/*`.
- Animacije su suptilne (`react-native-reanimated`), bez „spring“ efekata.
- Logo je `assets/GlajbLogo.svg`, a ikona aplikacije se vidi tek u pravom buildu.
