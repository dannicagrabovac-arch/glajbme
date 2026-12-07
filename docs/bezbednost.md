# Bezbednost

## Šta je zaštićeno

| Oblast | Mera |
|---|---|
| Lozinke korisnika | `bcrypt` (cena 10), hash se nikad ne vraća klijentu |
| Prijava | Ista poruka za pogrešan email i lozinku (nema nabrajanja naloga) |
| Token u aplikaciji | `expo-secure-store` (šifrovano skladište telefona) |
| Uloge | `autentikacija` i `samoUloge` na serveru. Uloga se ne može menjati preko API-ja, a samoregistracija je samo za trkače |
| Tuđi podaci | Brisanje naloga i otkazivanje zahteva samo za sopstvene. Telefon trkača vide samo vlasnik i volonteri |
| Admin šifra | `bcrypt` (cena 12), najmanje 12 znakova, kašnjenje 500 ms pri pogrešnoj, ograničenje 5 neuspelih pokušaja na 15 minuta po IP-u |
| Admin sesija | `httpOnly` kolačić, `SameSite=Strict`, putanja `/api/v1/admin`, 2 sata, poseban ključ i `audience` |
| CSRF (admin) | Obavezno zaglavlje `X-Admin-Request`, provera `Origin`, JSON telo |
| Zaglavlja | `helmet` sa strogim CSP-om (samo svoj origin i OpenFreeMap), bez `x-powered-by` |
| Unos u adminu | `zod` šeme (dužine, email, koordinate, broj tačaka) |
| Slike | Samo tipovi `jpeg/png/webp/heic`, najviše 5 MB, nasumično ime fajla. Brisanje samo unutar `uploads/` |
| Docker | Server radi kao korisnik `node`, tajne dolaze iz okruženja, a `.env` je u `.gitignore` |

## Poznata ograničenja

Ovo su stvari koje **nisu** rešene, i treba ih rešiti pre prave upotrebe:

1. **Nema HTTPS-a.** Server radi preko HTTP-a (HSTS je isključen), pa lozinke i tokeni putuju nešifrovano. Stavi server iza reverse proxy-ja sa HTTPS-om i postavi `ADMIN_COOKIE_SECURE=true`.
2. **Nema ograničenja pokušaja prijave korisnika** (`POST /korisnik/login`). Ograničenje postoji samo za admina.
3. **Nema provere jačine lozinke trkača na serveru.** Dovoljno je da polje nije prazno (admin za volontere traži najmanje 8 znakova).
4. **Korisnički token traje 7 dana** i ne može se poništiti na serveru (nema liste opozvanih tokena).
5. **`GET /korisnik/:id` i `GET /dogadjaj` su javni** (bez telefona i lozinke).
6. **`cors()` je otvoren** za sve origine (potrebno za aplikaciju). Admin se oslanja na CSRF zaštitu i `SameSite=Strict`, a ne na CORS.
7. **Slike u `/uploads` su javno dostupne** svakome ko zna putanju.
8. **Expo tunel (ngrok) je javna adresa** razvojnog Metro servera (a preko njega i `/api`), pa ga koristi samo za razvoj.

## Dobre prakse pri radu

- `JWT_SECRET` neka bude dug i nasumičan (`openssl rand -hex 32`). Njegova promena odjavljuje sve korisnike.
- Ne stavljaj `.env` u git. `ADMIN_PASSWORD` neka bude dugačka fraza.
- Za produkciju koristi `ADMIN_PASSWORD_HASH` (iz `npm run admin:hash`) umesto obične šifre.
