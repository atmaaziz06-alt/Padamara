"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, Loader2 } from "lucide-react";

export interface LeafletLocationMapProps {
  lat: number;
  lng: number;
  onSelectPosition: (lat: number, lng: number) => void;
  onRequestGps?: () => void;
  detectingGps?: boolean;
  heightClassName?: string;
}

function createPadamaraPinIcon(): L.DivIcon {
  return L.divIcon({
    className: "padamara-map-pin",
    html: `
      <div style="position:relative;width:36px;height:44px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;bottom:2px;width:16px;height:6px;border-radius:9999px;background:rgba(30,46,32,0.28);filter:blur(2px);"></div>
        <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:relative;filter:drop-shadow(0 4px 8px rgba(30,46,32,0.28));">
          <path d="M17 1C8.716 1 2 7.716 2 16C2 26.5 17 40.5 17 40.5C17 40.5 32 26.5 32 16C32 7.716 25.284 1 17 1Z" fill="#1E2E20" stroke="#EFECE6" stroke-width="2.5"/>
          <circle cx="17" cy="15.5" r="6" fill="#EFECE6"/>
          <circle cx="17" cy="15.5" r="2.8" fill="#3F4A1F"/>
        </svg>
      </div>
    `,
    iconSize: [36, 44],
    iconAnchor: [18, 42],
  });
}

export default function LeafletLocationMap({
  lat,
  lng,
  onSelectPosition,
  onRequestGps,
  detectingGps = false,
  heightClassName = "h-64",
}: LeafletLocationMapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const markerRef = React.useRef<L.Marker | null>(null);
  const onSelectRef = React.useRef(onSelectPosition);

  React.useEffect(() => {
    onSelectRef.current = onSelectPosition;
  }, [onSelectPosition]);

  // Initialize Leaflet map once
  React.useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 16,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([lat, lng], {
      draggable: true,
      icon: createPadamaraPinIcon(),
    }).addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onSelectRef.current(pos.lat, pos.lng);
    });

    map.on("click", (ev: L.LeafletMouseEvent) => {
      marker.setLatLng(ev.latlng);
      onSelectRef.current(ev.latlng.lat, ev.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    // Ensure tiles size correctly inside dialogs/sheets
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external lat/lng updates (GPS detection or search selection)
  React.useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;

    const current = marker.getLatLng();
    if (
      Math.abs(current.lat - lat) > 0.00001 ||
      Math.abs(current.lng - lng) > 0.00001
    ) {
      marker.setLatLng([lat, lng]);
      map.flyTo([lat, lng], Math.max(map.getZoom(), 16), { duration: 0.6 });
    }
  }, [lat, lng]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-border bg-cream-200 ${heightClassName}`}
    >
      <div ref={containerRef} className="h-full w-full z-0" />

      {onRequestGps && (
        <button
          type="button"
          onClick={onRequestGps}
          disabled={detectingGps}
          aria-label="Deteksi lokasi saya sekarang"
          className="absolute bottom-3 right-3 z-[400] inline-flex items-center gap-1.5 rounded-xl border border-border bg-white/95 px-3 py-2 text-xs font-semibold text-forest-900 shadow-brand-md backdrop-blur-sm transition-colors hover:bg-cream-100 disabled:opacity-60"
        >
          {detectingGps ? (
            <Loader2 className="h-4 w-4 animate-spin text-olive-600" />
          ) : (
            <Crosshair className="h-4 w-4 text-olive-600" />
          )}
          <span>{detectingGps ? "Mendeteksi..." : "Lokasi Saya"}</span>
        </button>
      )}
    </div>
  );
}

