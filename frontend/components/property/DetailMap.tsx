'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Property } from '@/types';

interface Props {
  prop: Property;
}

export default function DetailMap({ prop }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !prop.coords) return;
    const map = L.map(containerRef.current, {
      center: prop.coords,
      zoom: 15,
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
    const icon = L.divIcon({
      className: 'np-pin',
      html: `<div class="np-pin-dot is-on">${prop.mapLabel || prop.neighborhood}</div><div class="np-pin-stem"></div>`,
      iconSize: [110, 36],
      iconAnchor: [55, 36],
    });
    L.marker(prop.coords, { icon }).addTo(map);
    setTimeout(() => map.invalidateSize(), 80);
    return () => {
      map.remove();
    };
  }, [prop.id, prop.coords, prop.neighborhood]);

  return (
    <div
      className="map leaflet-host"
      ref={containerRef}
      style={{ aspectRatio: '2.2', marginTop: 8 }}
    />
  );
}
