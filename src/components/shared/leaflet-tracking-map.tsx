"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface LeafletTrackingMapProps {
  merchantLat: number;
  merchantLng: number;
  merchantName: string;
  deliveryLat: number;
  deliveryLng: number;
  deliveryLabel: string;
  driverLat?: number | null;
  driverLng?: number | null;
}

function makeBadgePin(bg: string, label: string): L.DivIcon {
  return L.divIcon({
    className: "padamara-track-pin",
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <span style="background:${bg};color:#EFECE6;font-size:10px;font-weight:700;padding:2px 7px;border-radius:9999px;white-space:nowrap;box-shadow:0 3px 8px rgba(30,46,32,0.25);border:1.5px solid #EFECE6;">
          ${label}
        </span>
        <span style="width:10px;height:10px;border-radius:9999px;background:${bg};border:2px solid #EFECE6;margin-top:2px;"></span>
      </div>
    `,
    iconSize: [84, 34],
    iconAnchor: [42, 32],
  });
}

export default function LeafletTrackingMap({
  merchantLat,
  merchantLng,
  merchantName,
  deliveryLat,
  deliveryLng,
  deliveryLabel,
  driverLat,
  driverLng,
}: LeafletTrackingMapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<L.Map | null>(null);

  React.useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    const storePos: L.LatLngTuple = [merchantLat, merchantLng];
    const destPos: L.LatLngTuple = [deliveryLat, deliveryLng];

    L.marker(storePos, {
      icon: makeBadgePin("#3F4A1F", "Toko"),
    })
      .bindPopup(merchantName)
      .addTo(map);

    L.marker(destPos, {
      icon: makeBadgePin("#1E2E20", "Tujuan"),
    })
      .bindPopup(deliveryLabel)
      .addTo(map);

    const points: L.LatLngTuple[] = [storePos, destPos];

    if (typeof driverLat === "number" && typeof driverLng === "number") {
      const drvPos: L.LatLngTuple = [driverLat, driverLng];
      points.splice(1, 0, drvPos);
      L.marker(drvPos, {
        icon: makeBadgePin("#4F7A3A", "Driver"),
      })
        .bindPopup("Driver Mahasiswa sedang mengantar")
        .addTo(map);
    }

    L.polyline(points, {
      color: "#1E2E20",
      weight: 3,
      dashArray: "6 6",
      opacity: 0.75,
    }).addTo(map);

    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [38, 38], maxZoom: 16 });

    mapRef.current = map;
    const timer = setTimeout(() => map.invalidateSize(), 160);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
    };
  }, [
    merchantLat,
    merchantLng,
    merchantName,
    deliveryLat,
    deliveryLng,
    deliveryLabel,
    driverLat,
    driverLng,
  ]);

  return (
    <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-2xl border border-border bg-cream-200">
      <div ref={containerRef} className="h-full w-full z-0" />
    </div>
  );
}

