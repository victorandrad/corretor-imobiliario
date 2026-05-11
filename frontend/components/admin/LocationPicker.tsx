'use client';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';

interface Props {
  coords: [number, number];
  onChange: (coords: [number, number], address?: string, neighborhood?: string) => void;
}

export default function LocationPicker({ coords, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import('leaflet').Map | null>(null);
  const markerRef = useRef<import('leaflet').Marker | null>(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [lat, lng] = coords;

  // mount map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let alive = true;

    import('leaflet').then(({ default: L }) => {
      if (!alive || !containerRef.current || mapRef.current) return;

      const pin = L.divIcon({
        className: '',
        html: '<span class="admin-map-pin"></span>',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 15,
        attributionControl: false,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

      const marker = L.marker([lat, lng], { draggable: true, icon: pin }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        reverse(pos.lat, pos.lng);
      });

      map.on('click', (e) => {
        marker.setLatLng(e.latlng);
        reverse(e.latlng.lat, e.latlng.lng);
      });

      mapRef.current = map;
      markerRef.current = marker;
    });

    return () => {
      alive = false;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // sync marker when parent switches property
  useEffect(() => {
    if (!markerRef.current || !mapRef.current) return;
    markerRef.current.setLatLng([lat, lng]);
    mapRef.current.setView([lat, lng], mapRef.current.getZoom(), { animate: true });
  }, [lat, lng]);

  const reverse = async (rlat: number, rlng: number) => {
    const c: [number, number] = [+rlat.toFixed(6), +rlng.toFixed(6)];
    onChange(c);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${rlat}&lon=${rlng}&format=json`,
        { headers: { 'Accept-Language': 'pt-BR,pt;q=0.9' } },
      );
      const d = await res.json();
      const { road = '', suburb = '', neighbourhood = '', city_district = '', city = '', town = '' } = d.address ?? {};
      const nbhd = suburb || neighbourhood || city_district || '';
      const short = [road, nbhd, city || town].filter(Boolean).join(', ');
      onChange(c, short || d.display_name, nbhd);
    } catch { /* keep current address */ }
  };

  const doSearch = async () => {
    if (!query.trim() || busy || !mapRef.current || !markerRef.current) return;
    setBusy(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=br`,
        { headers: { 'Accept-Language': 'pt-BR,pt;q=0.9' } },
      );
      const d = await res.json();
      if (d[0]) {
        const slat = parseFloat(d[0].lat);
        const slng = parseFloat(d[0].lon);
        markerRef.current.setLatLng([slat, slng]);
        mapRef.current.setView([slat, slng], 16);
        reverse(slat, slng);
      }
    } catch { /* silent */ }
    finally { setBusy(false); }
  };

  return (
    <div className="admin-field admin-field-wide">
      <span>Localização no mapa</span>
      <div className="admin-location-search">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && doSearch()}
          placeholder="Buscar endereço ou local…"
        />
        <button
          type="button"
          className="admin-btn ghost admin-upload-btn"
          onClick={doSearch}
          disabled={busy}
        >
          {busy ? <span className="admin-spinner admin-spinner-ink" /> : 'Buscar'}
        </button>
      </div>
      <div ref={containerRef} className="admin-location-map" />
      <p className="admin-notice">Clique no mapa ou arraste o marcador para ajustar.</p>
    </div>
  );
}
