import type { Tacka } from './api';

const R = 6371000;
const rad = (d: number) => (d * Math.PI) / 180;

export function rastojanje(a: Tacka, b: Tacka): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Duzina rute u kilometrima. */
export function duzinaKm(ruta: Tacka[]): number {
  let m = 0;
  for (let i = 1; i < ruta.length; i++) m += rastojanje(ruta[i - 1], ruta[i]);
  return m / 1000;
}

export const formatKm = (km: number) => km.toFixed(2).replace('.', ',');

const MESECI = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'];
export function formatDatum(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}. ${MESECI[d.getMonth()]} ${d.getFullYear()}.`;
}

/** ISO -> vrednost za <input type="datetime-local"> u lokalnom vremenu */
export function uInput(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Smanjuje sliku i vraca base64 (bez prefiksa) i tip, da zahtev ostane mali. */
export async function pripremiSliku(fajl: File): Promise<{ base64: string; tip: string; pregled: string }> {
  if (!fajl.type.startsWith('image/')) throw new Error('Izaberi fajl koji je slika.');
  const url = URL.createObjectURL(fajl);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Slika se ne može učitati.'));
      i.src = url;
    });
    const skala = Math.min(1, 1600 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * skala);
    canvas.height = Math.round(img.height * skala);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    return { base64: dataUrl.split(',')[1], tip: 'image/jpeg', pregled: dataUrl };
  } finally {
    URL.revokeObjectURL(url);
  }
}
