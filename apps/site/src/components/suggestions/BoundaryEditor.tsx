import { useCallback, useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import type { GeoJsonObject, FeatureCollection, Feature, Geometry } from "geojson";
import "leaflet/dist/leaflet.css";
import "leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";

interface BoundaryEditorProps {
  existingGeojson?: string | null;
  onGeometryChange: (geojson: string | null) => void;
  className?: string;
}

function DrawControls({
  existingGeojson,
  onGeometryChange,
}: {
  existingGeojson?: string | null;
  onGeometryChange: (geojson: string | null) => void;
}) {
  const map = useMap();
  const drawnItemsRef = useRef<L.FeatureGroup>(new L.FeatureGroup());
  const controlRef = useRef<L.Control.Draw | null>(null);

  const extractGeojson = useCallback(() => {
    const fg = drawnItemsRef.current;
    const layers = fg.getLayers();
    if (layers.length === 0) {
      onGeometryChange(null);
      return;
    }

    const features: Feature<Geometry>[] = [];
    fg.eachLayer((layer) => {
      if ("toGeoJSON" in layer && typeof layer.toGeoJSON === "function") {
        features.push(layer.toGeoJSON() as Feature<Geometry>);
      }
    });

    const fc: FeatureCollection = {
      type: "FeatureCollection",
      features,
    };

    const polygons = fc.features
      .map((f) => f.geometry)
      .filter(
        (g): g is Extract<Geometry, { type: "Polygon" | "MultiPolygon" }> =>
          g.type === "Polygon" || g.type === "MultiPolygon",
      );

    if (polygons.length === 0) {
      onGeometryChange(null);
      return;
    }

    const coordinates = polygons.flatMap((g) =>
      g.type === "MultiPolygon" ? g.coordinates : [g.coordinates],
    );

    const multiPolygon = {
      type: "MultiPolygon" as const,
      coordinates,
    };

    onGeometryChange(JSON.stringify(multiPolygon));
  }, [onGeometryChange]);

  useEffect(() => {
    const fg = drawnItemsRef.current;
    map.addLayer(fg);

    const drawControl = new L.Control.Draw({
      position: "topright",
      draw: {
        polygon: {
          allowIntersection: true,
          shapeOptions: {
            color: "#3b82f6",
            weight: 2,
          },
        },
        polyline: false,
        circle: false,
        rectangle: false,
        circlemarker: false,
        marker: false,
      },
      edit: {
        featureGroup: fg,
        remove: true,
        edit: {
          selectedPathOptions: {
            maintainColor: true,
          },
        },
      },
    });

    controlRef.current = drawControl;
    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, (e: L.DrawEvents.Created) => {
      fg.addLayer(e.layer);
      extractGeojson();
    });

    map.on(L.Draw.Event.EDITED, () => extractGeojson());
    map.on(L.Draw.Event.DELETED, () => extractGeojson());

    return () => {
      map.removeControl(drawControl);
      map.removeLayer(fg);
    };
  }, [map, extractGeojson]);

  return null;
}

function FitBounds({ geojson }: { geojson?: string | null }) {
  const map = useMap();
  const hasFitted = useRef(false);

  useEffect(() => {
    if (hasFitted.current || !geojson) return;
    try {
      const parsed = JSON.parse(geojson) as GeoJsonObject;
      const layer = L.geoJSON(parsed);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds.pad(0.1));
        hasFitted.current = true;
      }
    } catch {
      /* ignore parse errors */
    }
  }, [map, geojson]);

  return null;
}

export function BoundaryEditor({
  existingGeojson,
  onGeometryChange,
  className,
}: BoundaryEditorProps) {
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
      <div className={`flex h-[400px] items-center justify-center rounded-md border bg-muted ${className ?? ""}`}>
        Loading map...
      </div>
    );
  }

  const parsedExisting = existingGeojson ? (() => {
    try {
      return JSON.parse(existingGeojson) as GeoJsonObject;
    } catch {
      return null;
    }
  })() : null;

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-9999"
          : `relative overflow-hidden rounded-md border ${className ?? ""}`
      }
      style={fullscreen ? { height: "100dvh", width: "100vw" } : { height: "400px" }}
    >
      {fullscreen && (
        <div className="absolute inset-0 z-0 bg-background" />
      )}
      <MapContainer
        ref={mapRef}
        center={[-1.286389, 36.817223]}
        zoom={7}
        style={{ height: "100%", width: "100%", position: "relative", zIndex: 1 }}
        zoomControl
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {parsedExisting && (
          <GeoJSON
            data={parsedExisting}
            style={{
              color: "#ef4444",
              weight: 2,
              opacity: 0.6,
              fillColor: "#ef4444",
              fillOpacity: 0.1,
              dashArray: "5, 5",
            }}
          />
        )}
        <FitBounds geojson={existingGeojson} />
        <DrawControls
          existingGeojson={existingGeojson}
          onGeometryChange={onGeometryChange}
        />
      </MapContainer>

      <button
        type="button"
        onClick={() => setFullscreen((prev) => !prev)}
        className="absolute top-2 left-1/2 z-10000 -translate-x-1/2 rounded-md bg-background/90 px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur transition-colors hover:bg-background"
      >
        {fullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen"}
      </button>

      <div className="absolute bottom-2 left-2 z-10000 rounded bg-background/80 px-2 py-1 text-xs">
        <span className="mr-3 inline-flex items-center gap-1">
          <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-red-500" />
          Existing boundary
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-0.5 w-4 border-t-2 border-blue-500" />
          Your drawing
        </span>
      </div>
    </div>
  );
}
