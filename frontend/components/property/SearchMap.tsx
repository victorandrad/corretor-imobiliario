'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Property } from '@/types';
import { fmtBRLshort } from '@/lib/format';

interface Props {
  properties: Property[];
  onOpen: (p: Property) => void;
}

export default function SearchMap({ properties, onOpen }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    window.__npOpenProp = (id: string) => {
      const p = properties.find((x) => x.id === id);
      if (p) onOpen(p);
    };
    return () => { delete window.__npOpenProp; };
  }, [properties, onOpen]);

  // Init map once
  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current, {
      center: [-23.2003, -47.2935],
      zoom: 13,
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
    containerRef.current.addEventListener('wheel', (e: WheelEvent) => {
      if (e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        map.setZoom(map.getZoom() + (e.deltaY > 0 ? -0.5 : 0.5));
      }
    }, { passive: false, capture: true });
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  // Rebuild markers when properties change
  useEffect(() => {
    if (!mapRef.current) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    const pts: L.LatLngTuple[] = [];

    properties.forEach((p) => {
      if (!p.coords || !mapRef.current) return;
      const price = p.transaction === 'aluguel' ? fmtBRLshort(p.rent!) + '/mês' : fmtBRLshort(p.price);
      const icon = L.divIcon({
        className: 'np-pin',
        html: `<div class="np-pin-dot">${price}</div><div class="np-pin-stem"></div>`,
        iconSize: [90, 36],
        iconAnchor: [45, 36],
      });
      const m = L.marker(p.coords, { icon }).addTo(mapRef.current);
      const gmaps = `https://www.google.com/maps/search/?api=1&query=${p.coords[0]},${p.coords[1]}`;
      const dir = `https://www.google.com/maps/dir/?api=1&destination=${p.coords[0]},${p.coords[1]}`;
      m.bindPopup(
        `<div class="np-popup">
          <img src="${p.cover}" alt="" class="np-popup-img"/>
          <div class="np-popup-loc">${p.type} · ${p.neighborhood}</div>
          <div class="np-popup-title">${p.title}</div>
          <div class="np-popup-price">${price}</div>
          <div class="np-popup-meta">${p.bedrooms > 0 ? p.bedrooms + ' dorm · ' : ''}${p.area} m²</div>
          <div class="np-popup-actions">
            <button class="np-pop-btn primary" onclick="window.__npOpenProp('${p.id}')">Ver detalhes</button>
            <a class="np-pop-btn" href="${gmaps}" target="_blank" rel="noreferrer"><i class="fa-solid fa-up-right-from-square"></i> Google Maps</a>
            <a class="np-pop-btn" href="${dir}" target="_blank" rel="noreferrer"><i class="fa-solid fa-diamond-turn-right"></i> Como chegar</a>
          </div>
        </div>`,
        { className: 'np-popup-wrap', maxWidth: 280 }
      );
      markersRef.current.push(m);
      pts.push(p.coords);
    });

    if (pts.length > 0) {
      mapRef.current.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
    }
    setTimeout(() => mapRef.current?.invalidateSize(), 80);
  }, [properties]);

  return <div className="map leaflet-host" ref={containerRef} />;
}
