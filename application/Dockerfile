# syntax=docker/dockerfile:1
#
# GlajbMe mobilna aplikacija (Expo), za razvoj. Pokrece Metro sa ngrok tunelom (npm start),
# pa aplikaciju mozes da otvoris u Expo Go na telefonu skeniranjem QR koda iz logova:
#   docker compose logs -f app
FROM node:22-slim

ENV EXPO_NO_TELEMETRY=1 \
    NODE_ENV=development
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci \
 && npm install --no-save @expo/ngrok@^4.1.0

COPY . .

# Metro (i /api, /uploads koji prosledjuje na server)
EXPOSE 8081

CMD ["npm", "start"]
