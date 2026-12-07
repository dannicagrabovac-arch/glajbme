# syntax=docker/dockerfile:1
#
# GlajbMe server + admin panel. Build kontekst je koren repozitorijuma (glajbme/), jer se u sliku
# ugradjuje i React admin panel iz ../admin:
#   docker build -f server/Dockerfile -t glajbme-server .
#
# Podesavanje se radi iskljucivo preko promenljivih okruzenja (vidi docker-compose.yml i .env.example):
#   DATABASE_URL   adresa PostgreSQL baze                                  (obavezno)
#   JWT_SECRET     tajni kljuc za tokene korisnika                          (obavezno)
#   ADMIN_PASSWORD sifra za admin panel, najmanje 12 znakova                (obavezno za /admin)
#   ADMIN_PASSWORD_HASH  umesto ADMIN_PASSWORD: gotov bcrypt hash           (opciono)
#   ADMIN_JWT_SECRET     poseban kljuc za admin token (inace se izvodi iz JWT_SECRET)
#   ADMIN_COOKIE_SECURE  true samo kad se servira preko HTTPS-a             (podrazumevano false)
#   JWT_EXPIRES_IN, PORT, SEED_DB (true: ubaci primer dogadjaje pri pokretanju)

# ---------- 1. Admin panel (React) ----------
FROM node:22-slim AS admin
WORKDIR /app/admin
COPY admin/package.json admin/package-lock.json ./
RUN npm ci
COPY admin/ ./
# vite.config.ts upisuje build u ../server/admin-dist
RUN npm run build

# ---------- 2. Zavisnosti servera + Prisma klijent ----------
FROM node:22-slim AS deps
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app/server
COPY server/package.json server/package-lock.json server/prisma.config.js ./
COPY server/prisma ./prisma
# postinstall pokrece "prisma generate", kome treba samo da DATABASE_URL postoji (ne povezuje se)
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npm ci

# ---------- 3. Pokretanje ----------
FROM node:22-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    PORT=8080
WORKDIR /app/server
# uploads je volumen (slike korisnika i dogadjaja); mora da pripada korisniku "node"
RUN mkdir -p uploads && chown node:node /app /app/server uploads

COPY --chown=node:node --from=deps /app/server/node_modules ./node_modules
COPY --chown=node:node --from=deps /app/server/src/generated ./src/generated
COPY --chown=node:node server/ ./
COPY --chown=node:node --from=admin /app/server/admin-dist ./admin-dist
RUN chmod +x docker-entrypoint.sh
USER node

EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=5s --start-period=40s --retries=6 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8080)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["./docker-entrypoint.sh"]
