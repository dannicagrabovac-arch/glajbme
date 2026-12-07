#!/bin/sh
# Pokretanje servera u kontejneru: migracije baze, opciono seed, pa server.
set -e

if [ -z "$DATABASE_URL" ]; then
  echo "[start] DATABASE_URL nije postavljen" >&2
  exit 1
fi
if [ -z "$JWT_SECRET" ]; then
  echo "[start] JWT_SECRET nije postavljen" >&2
  exit 1
fi

echo "[start] Primenjujem migracije baze..."
./node_modules/.bin/prisma migrate deploy

if [ "$SEED_DB" = "true" ]; then
  echo "[start] Ubacujem primer dogadjaje (SEED_DB=true)..."
  node prisma/seed.js
fi

echo "[start] Pokrecem server na portu ${PORT:-8080}"
exec node src/app.js
