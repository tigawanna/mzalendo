import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import type { GeoJsonObject } from "geojson";
import "leaflet/dist/leaflet.css";
import { MaximizeIcon, MinimizeIcon } from "lucide-react";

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
  const [fullscreen, setFullscreen] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setFullscreen(false);
    }
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [fullscreen]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    let frame: number;
    const invalidate = () => {
      map.invalidateSize({ animate: false });
    };
    frame = requestAnimationFrame(() => {
      invalidate();
      setTimeout(invalidate, 100);
      setTimeout(invalidate, 300);
    });
    return () => cancelAnimationFrame(frame);
  }, [fullscreen]);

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
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-9999"
          : `relative overflow-hidden rounded-md border ${className ?? ""}`
      }
      style={fullscreen ? { height: "100dvh", width: "100vw" } : undefined}
    >
      {fullscreen && (
        <div className="absolute inset-0 z-0 bg-background" />
      )}
      <MapContainer
        ref={mapRef}
        center={[-1.286389, 36.817223]}
        zoom={7}
        style={{ height: fullscreen ? "100%" : "400px", width: "100%", position: "relative", zIndex: 1 }}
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

      <button
        type="button"
        onClick={() => setFullscreen((prev) => !prev)}
        className="absolute top-2 left-1/2 z-10000 -translate-x-1/2 rounded-md bg-background/90 px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur transition-colors hover:bg-background flex items-center gap-1.5"
      >
        {fullscreen ? <MinimizeIcon className="size-3" /> : <MaximizeIcon className="size-3" />}
        {fullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen"}
      </button>

      <div className="absolute bottom-2 left-2 z-10000 rounded bg-background/80 px-2 py-1 text-xs">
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
