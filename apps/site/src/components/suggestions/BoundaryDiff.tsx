import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import type { GeoJsonObject } from "geojson";
import "leaflet/dist/leaflet.css";

interface BoundaryDiffProps {
  currentGeojson?: string | null;
  proposedGeojson?: string | null;
  className?: string;
}

function FitAllBounds({
  currentGeojson,
  proposedGeojson,
}: {
  currentGeojson?: string | null;
  proposedGeojson?: string | null;
}) {
  const map = useMap();
  const hasFitted = useRef(false);

  useEffect(() => {
    if (hasFitted.current) return;
    const group = L.featureGroup();

    for (const raw of [currentGeojson, proposedGeojson]) {
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as GeoJsonObject;
        L.geoJSON(parsed).addTo(group);
      } catch {
        /* skip */
      }
    }

    if (group.getLayers().length > 0) {
      map.fitBounds(group.getBounds().pad(0.1));
      hasFitted.current = true;
    }
  }, [map, currentGeojson, proposedGeojson]);

  return null;
}

export function BoundaryDiff({
  currentGeojson,
  proposedGeojson,
  className,
}: BoundaryDiffProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className={`flex min-h-[400px] items-center justify-center rounded-md border bg-muted ${className ?? ""}`}>
        Loading map...
      </div>
    );
  }

  const parsedCurrent = currentGeojson ? (() => {
    try {
      return JSON.parse(currentGeojson) as GeoJsonObject;
    } catch {
      return null;
    }
  })() : null;

  const parsedProposed = proposedGeojson ? (() => {
    try {
      return JSON.parse(proposedGeojson) as GeoJsonObject;
    } catch {
      return null;
    }
  })() : null;

  const hasGeometry = parsedCurrent || parsedProposed;

  if (!hasGeometry) {
    return (
      <div className={`flex min-h-[200px] items-center justify-center rounded-md border bg-muted text-muted-foreground ${className ?? ""}`}>
        No geometry data available
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-md border ${className ?? ""}`}>
      <MapContainer
        center={[-1.286389, 36.817223]}
        zoom={7}
        className="z-0 min-h-[400px] w-full"
        zoomControl
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {parsedCurrent && (
          <GeoJSON
            data={parsedCurrent}
            style={{
              color: "#ef4444",
              weight: 2,
              opacity: 0.7,
              fillColor: "#ef4444",
              fillOpacity: 0.1,
              dashArray: "5, 5",
            }}
          />
        )}
        {parsedProposed && (
          <GeoJSON
            data={parsedProposed}
            style={{
              color: "#22c55e",
              weight: 2,
              opacity: 0.8,
              fillColor: "#22c55e",
              fillOpacity: 0.15,
            }}
          />
        )}
        <FitAllBounds currentGeojson={currentGeojson} proposedGeojson={proposedGeojson} />
      </MapContainer>
      <div className="absolute bottom-2 left-2 z-1000 rounded bg-background/80 px-2 py-1 text-xs">
        {parsedCurrent && (
          <span className="mr-3 inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-red-500" />
            Current
          </span>
        )}
        {parsedProposed && (
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-4 border-t-2 border-green-500" />
            Proposed
          </span>
        )}
      </div>
    </div>
  );
}
