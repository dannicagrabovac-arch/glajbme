import type { Koordinata } from '@/lib/api';

const R = 6371000;
const rad = (d: number) => (d * Math.PI) / 180;

/** Rastojanje izmedju dve tacke u metrima (haversine). */
export function rastojanje(a: Koordinata, b: Koordinata): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Kumulativna duzina rute do svake tacke (metri). */
export function kumulativno(ruta: Koordinata[]): number[] {
  const out = [0];
  for (let i = 1; i < ruta.length; i++) out.push(out[i - 1] + rastojanje(ruta[i - 1], ruta[i]));
  return out;
}

export function duzinaRute(ruta: Koordinata[]): number {
  const k = kumulativno(ruta);
  return k[k.length - 1] ?? 0;
}

/** Najblize teme rute poziciji. Vraca indeks i udaljenost od rute (metri). */
export function najbliziIndeks(ruta: Koordinata[], tacka: Koordinata) {
  let indeks = 0;
  let min = Infinity;
  ruta.forEach((t, i) => {
    const d = rastojanje(t, tacka);
    if (d < min) {
      min = d;
      indeks = i;
    }
  });
  return { indeks, udaljenost: min };
}

/** Okvir rute za MapView.fitToCoordinates */
export function regionZaRutu(ruta: Koordinata[]) {
  if (ruta.length === 0) {
    return { latitude: 44.8125, longitude: 20.4612, latitudeDelta: 0.08, longitudeDelta: 0.08 };
  }
  const lats = ruta.map((t) => t.lat);
  const lngs = ruta.map((t) => t.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.6, 0.01),
    longitudeDelta: Math.max((maxLng - minLng) * 1.6, 0.01),
  };
}

export function formatVreme(sekunde: number): string {
  const s = Math.max(0, Math.floor(sekunde));
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

/** min/km iz brzine u km/h, npr. "5:06" */
export function formatTempo(kmh: number): string | null {
  if (!Number.isFinite(kmh) || kmh < 1) return null;
  const minPoKm = 60 / kmh;
  const m = Math.floor(minPoKm);
  const s = Math.round((minPoKm - m) * 60);
  return `${m}:${String(s === 60 ? 0 : s).padStart(2, '0')}`;
}

/** 17.8 -> "17,8" (srpski zarez) */
export function formatKm(km: number, decimale = 1): string {
  return km.toFixed(decimale).replace('.', ',');
}

export function formatDatum(iso: string): string {
  const meseci = [
    'januar', 'februar', 'mart', 'april', 'maj', 'jun',
    'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar',
  ];
  const d = new Date(iso);
  return `${d.getDate()}. ${meseci[d.getMonth()]} ${d.getFullYear()}.`;
}
