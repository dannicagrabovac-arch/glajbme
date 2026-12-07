import * as maplibregl from 'maplibre-gl';
// Vite upakuje radni proces (worker) zajedno sa njegovim zavisnostima i vraca njegovu adresu
import radniProces from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { useEffect, useRef, useState } from 'react';

import type { Tacka } from './api';

type Props = {
  ruta: Tacka[];
  onDodaj: (t: Tacka) => void;
  onPomeri: (indeks: number, t: Tacka) => void;
  onObrisi: (indeks: number) => void;
};

maplibregl.setWorkerUrl(radniProces);

// OpenFreeMap: besplatne vektorske mape, bez API kljuca
// Uvek svetli stil (Liberty): tamni stil je previse taman pa se staza slabo vidi
const STIL = 'https://tiles.openfreemap.org/styles/liberty';
const SRBIJA: [number, number] = [21.0059, 44.0165]; // [lng, lat]

function linijaGeoJson(ruta: Tacka[]) {
  return {
    type: 'Feature' as const,
    properties: {},
    geometry: { type: 'LineString' as const, coordinates: ruta.map((t) => [t.lng, t.lat]) },
  };
}

function napraviMarker(indeks: number, ukupno: number): HTMLDivElement {
  const el = document.createElement('div');
  const vrsta = indeks === 0 ? 'start' : indeks === ukupno - 1 && ukupno > 1 ? 'cilj' : '';
  el.className = `tacka ${vrsta}`;
  el.textContent = vrsta === 'start' ? 'S' : vrsta === 'cilj' ? 'C' : String(indeks + 1);
  return el;
}

export function RutaMapa({ ruta, onDodaj, onPomeri, onObrisi }: Props) {
  const kontejner = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const markeri = useRef<maplibregl.Marker[]>([]);
  const [nedostupno, setNedostupno] = useState(false);

  // Najnovije vrednosti za rukovaoce dogadjajima (mapa se pravi samo jednom)
  const rutaRef = useRef(ruta);
  const handleri = useRef({ onDodaj, onPomeri, onObrisi });
  useEffect(() => {
    rutaRef.current = ruta;
    handleri.current = { onDodaj, onPomeri, onObrisi };
  });

  function dodajSloj(m: maplibregl.Map) {
    if (!m.getSource('ruta')) m.addSource('ruta', { type: 'geojson', data: linijaGeoJson(rutaRef.current) });
    if (!m.getLayer('ruta-linija')) {
      m.addLayer({
        id: 'ruta-linija',
        type: 'line',
        source: 'ruta',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#0f8cc0', 'line-width': 5, 'line-opacity': 0.95 },
      });
    }
  }

  // Pravljenje mape
  useEffect(() => {
    if (!kontejner.current) return;
    let m: maplibregl.Map;
    try {
      m = new maplibregl.Map({
        container: kontejner.current,
        style: STIL,
        center: SRBIJA,
        zoom: 7,
        doubleClickZoom: false,
        attributionControl: { compact: true },
      });
    } catch {
      setNedostupno(true);
      return;
    }
    mapa.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    m.on('style.load', () => dodajSloj(m));
    m.on('click', (e) => {
      handleri.current.onDodaj({ lat: +e.lngLat.lat.toFixed(6), lng: +e.lngLat.lng.toFixed(6) });
    });

    // Pri otvaranju postojeceg dogadjaja mapa se priblizi na stazu
    const pocetna = rutaRef.current;
    if (pocetna.length > 1) {
      const granice = new maplibregl.LngLatBounds();
      pocetna.forEach((t) => granice.extend([t.lng, t.lat]));
      m.fitBounds(granice, { padding: 70, duration: 0 });
    }

    return () => {
      markeri.current.forEach((k) => k.remove());
      markeri.current = [];
      m.remove();
      mapa.current = null;
    };
  }, []);

  // Uskladjivanje linije i tacaka sa stanjem
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    const izvor = m.getSource('ruta') as maplibregl.GeoJSONSource | undefined;
    izvor?.setData(linijaGeoJson(ruta));

    markeri.current.forEach((k) => k.remove());
    markeri.current = ruta.map((t, i) => {
      const el = napraviMarker(i, ruta.length);
      // klik na tacku ne sme da doda novu tacku ispod nje
      el.addEventListener('click', (e) => e.stopPropagation());
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        handleri.current.onObrisi(i);
      });
      const marker = new maplibregl.Marker({ element: el, draggable: true }).setLngLat([t.lng, t.lat]).addTo(m);
      marker.on('dragend', () => {
        const p = marker.getLngLat();
        handleri.current.onPomeri(i, { lat: +p.lat.toFixed(6), lng: +p.lng.toFixed(6) });
      });
      return marker;
    });
  }, [ruta]);

  if (nedostupno) {
    return (
      <div className="prazno" style={{ height: '100%' }}>
        <p>Mapa zahteva WebGL, koji ovaj pregledač ne podržava.</p>
      </div>
    );
  }
  return <div ref={kontejner} className="mapa-platno" />;
}
