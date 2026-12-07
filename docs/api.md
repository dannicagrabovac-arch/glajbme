# API

Osnovna adresa: `http://localhost:8080/api/v1`. Telo i odgovori su JSON. Greške imaju oblik `{ "greska": "poruka" }`.

Korisničke rute traže zaglavlje `Authorization: Bearer <token>` (token se dobija pri prijavi ili registraciji). Admin rute koriste kolačić, vidi [Admin API](#admin-api).

## Opšti kodovi grešaka

| Kod | Značenje |
|---|---|
| 400 | Neispravan ili nedostajući podatak |
| 401 | Nema tokena, token je neispravan ili istekao |
| 403 | Nedozvoljena uloga ili tuđi resurs |
| 404 | Resurs ne postoji (ili ruta: `{ "greska": "Ruta ne postoji" }`) |
| 409 | Email je zauzet, ili je zahtev već otkazan |
| 413 | Slika je prevelika (JSON telo je ograničeno na 10 MB) |
| 500 | Greška na serveru |

## Slike

Slika se šalje na dva načina, i server prihvata oba:

- **JSON (koristi ga aplikacija):** `slikaBase64` (čist base64 ili `data:` URL) i `slikaTip` (`image/jpeg`, `image/png`, `image/webp`, `image/heic`).
- **multipart/form-data:** polje `slika` (samo na `POST /korisnik` i `PUT /korisnik`).

Najviše **5 MB**. Server čuva fajl u `uploads/` i vraća putanju `/uploads/<ime>`, koja je javno dostupna.

## Korisnik

### `POST /korisnik`: registracija trkača

```json
{ "naziv": "Marko", "email": "marko@primer.rs", "lozinka": "tajna123", "telefon": "+381641234567", "slikaBase64": "...", "slikaTip": "image/jpeg" }
```

`naziv`, `email` i `lozinka` su obavezni. `uloga` se ignoriše ako je `MARATONAC`, a svaka druga vrednost vraća 403 (volontere pravi admin). Odgovor **201**:

```json
{ "korisnik": { "id": 1, "naziv": "Marko", "email": "marko@primer.rs", "uloga": "MARATONAC", "slika": null, "telefon": "+381641234567", "createdAt": "...", "updatedAt": "..." },
  "token": "eyJhbGciOi..." }
```

Greške: 400 (nedostaje polje), 403 (pokušaj registracije volontera), 409 (email zauzet).

### `POST /korisnik/login`

Telo `{ "email", "lozinka" }`. Odgovor **200** `{ korisnik, token }`. Za pogrešan email i pogrešnu lozinku se vraća ista poruka (401).

### `GET /korisnik/me` (token)

Prijavljeni korisnik, sa `telefon`.

### `PUT /korisnik` (token)

Menja svoje podatke: `naziv`, `email`, `telefon`, `lozinka`, slika. Sva polja su opciona. **Uloga se ne može menjati.** 409 ako je email zauzet.

### `GET /korisnik/:id`

Javni podaci korisnika (bez `telefon` i lozinke).

### `DELETE /korisnik/:id` (token)

Briše sopstveni nalog (i sve njegove zahteve i poruke). Tuđi id vraća 403. Odgovor **204**.

## Događaji (javno, samo čitanje)

### `GET /dogadjaj`

Svi događaji, rastuće po datumu.

```json
[{ "id": 2, "naziv": "Beogradski maraton 2027", "datum": "2027-04-18T08:00:00.000Z", "slika": "/uploads/1796...jpg",
   "ruta": [{ "lat": 44.8143, "lng": 20.4378 }, { "lat": 44.8160, "lng": 20.444 }],
   "createdAt": "...", "updatedAt": "..." }]
```

### `GET /dogadjaj/:id`

Jedan događaj, ili 404. Događaje pravi, menja i briše samo admin.

## Zahtevi za pomoć

Svi traže token. Oblik zahteva (`Zahtev`):

```json
{ "id": 7, "dogadjajId": 2, "lat": 44.81, "lng": 20.46, "kilometar": 12.4, "status": "NOV",
  "createdAt": "...", "updatedAt": "...",
  "korisnik": { "id": 1, "naziv": "Marko", "slika": null, "telefon": "+381641234567" },
  "poruke": [{ "id": 3, "tekst": "Stižem za dva minuta.", "createdAt": "...", "autor": { "id": 5, "naziv": "Ana" } }] }
```

### Uloga `MARATONAC`

| Metoda i putanja | Opis |
|---|---|
| `POST /zahtev` | Telo `{ dogadjajId, lat, lng, kilometar? }`. Trkač ima **najviše jedan aktivan zahtev po događaju**: prvi poziv vraća **201**, a svaki sledeći ažurira lokaciju (**200**). 404 ako događaj ne postoji, 400 za neispravne koordinate |
| `GET /zahtev/moj?dogadjajId=` | Moj aktivan (neotkazan) zahtev za događaj, ili `null` |
| `DELETE /zahtev/:id` | Otkazuje svoj zahtev (status `OTKAZAN`). **204**, tuđi zahtev 403 |

### Uloga `VOLONTER`

| Metoda i putanja | Opis |
|---|---|
| `GET /zahtev?dogadjajId=` | Svi neotkazani zahtevi na događaju, najnoviji prvo (sa telefonom trkača) |
| `POST /zahtev/:id/poruka` | Telo `{ "tekst": "..." }` (1 do 500 znakova). Pravi poruku i postavlja status na `POSLATO`. **201** sa ažuriranim zahtevom. 409 ako je zahtev otkazan |

Pogrešna uloga vraća 403.

## Admin API

Prefiks `/api/v1/admin`. Autentikacija je **kolačić** `admin_token` (`httpOnly`, `SameSite=Strict`, 2 sata).

**Zahtevi koji menjaju podatke** (POST, PUT, DELETE) moraju imati zaglavlje `X-Admin-Request: 1`, a telo mora biti JSON (osim za DELETE). Ako postoji `Origin`, mora se poklapati sa `Host`. Inače je odgovor 403 ili 415.

| Metoda i putanja | Opis |
|---|---|
| `POST /login` | `{ "sifra": "..." }`. Postavlja kolačić. 401 pogrešna šifra, 429 previše pokušaja (5 neuspelih na 15 min po IP-u), 503 admin nije podešen |
| `POST /logout` | Briše kolačić |
| `GET /me` | `{ "ok": true }` ako je sesija važeća, inače 401 |
| `GET /volonteri` | Lista volontera |
| `POST /volonteri` | `{ naziv (2-80), email, lozinka (8-100), telefon? }`. 409 ako je email zauzet |
| `PUT /volonteri/:id` | Isto, sva polja opciona (prazna `lozinka` je ignorisana) |
| `DELETE /volonteri/:id` | Briše volontera (samo uloge `VOLONTER`) |
| `GET /dogadjaji`, `GET /dogadjaji/:id` | Događaji |
| `POST /dogadjaji` | `{ naziv (2-120), datum, ruta (2-5000 tačaka), slikaBase64?, slikaTip? }` |
| `PUT /dogadjaji/:id` | Isto, sva polja opciona. Nova slika briše staru |
| `DELETE /dogadjaji/:id` | Briše događaj i njegovu sliku |

Primer prijave i poziva sa `curl`:

```bash
curl -c kolacic.txt -H 'X-Admin-Request: 1' -H 'Content-Type: application/json' \
     -X POST localhost:8080/api/v1/admin/login -d '{"sifra":"moja-duga-admin-sifra"}'

curl -b kolacic.txt localhost:8080/api/v1/admin/volonteri
```
