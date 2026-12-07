const { getDefaultConfig } = require('expo/metro-config');
const http = require('http');

const config = getDefaultConfig(__dirname);

// Razvoj: telefon (Expo Go, tunel) vidi samo Metro, pa /api i /uploads
// prosledjujemo na backend (podrazumevano isti računar, port 8080).
// U Docker-u je backend drugi kontejner (BACKEND_HOST=server), lokalno je isti racunar.
const BACKEND = {
  host: process.env.BACKEND_HOST || '127.0.0.1',
  port: Number(process.env.BACKEND_PORT) || 8080,
};

config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => (req, res, next) => {
    if (!/^\/(api|uploads)\//.test(req.url ?? '')) return middleware(req, res, next);

    const proxy = http.request(
      { ...BACKEND, path: req.url, method: req.method, headers: { ...req.headers, host: `${BACKEND.host}:${BACKEND.port}` } },
      (backendRes) => {
        res.writeHead(backendRes.statusCode ?? 502, backendRes.headers);
        backendRes.pipe(res);
      },
    );
    proxy.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ greska: 'Server nije dostupan' }));
    });
    req.pipe(proxy);
  },
};

module.exports = config;
