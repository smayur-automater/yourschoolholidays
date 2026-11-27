"use client";

import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

/** Free OSM raster tiles — no API key required. Fine for this traffic level; swap for a paid tile provider before scaling up. */
const OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  href?: string;
}

export function ActivityMap({
  points,
  height = 320,
  zoom = 12,
  onSelect,
}: {
  points: MapPoint[];
  height?: number;
  zoom?: number;
  onSelect?: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || points.length === 0) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OSM_STYLE,
      center: [points[0].lng, points[0].lat],
      zoom,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    const markers: maplibregl.Marker[] = [];
    for (const point of points) {
      const el = document.createElement("button");
      el.setAttribute("aria-label", point.label);
      el.style.width = "28px";
      el.style.height = "28px";
      el.style.borderRadius = "50%";
      el.style.border = "3px solid white";
      el.style.background = "#0f6e6b";
      el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
      el.style.cursor = "pointer";
      el.onclick = () => onSelect?.(point.id);

      const marker = new maplibregl.Marker({ element: el }).setLngLat([point.lng, point.lat]).addTo(map);
      markers.push(marker);
    }

    if (points.length > 1) {
      const bounds = points.reduce(
        (b, p) => b.extend([p.lng, p.lat]),
        new maplibregl.LngLatBounds([points[0].lng, points[0].lat], [points[0].lng, points[0].lat])
      );
      map.fitBounds(bounds, { padding: 60, maxZoom: 14 });
    }

    return () => {
      markers.forEach((m) => m.remove());
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.map((p) => p.id).join(",")]);

  return <div ref={containerRef} style={{ height }} className="w-full overflow-hidden rounded-[var(--radius-card)]" />;
}
