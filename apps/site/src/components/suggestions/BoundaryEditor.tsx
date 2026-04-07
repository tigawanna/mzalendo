import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import type { GeoJsonObject, FeatureCollection, Feature, Geometry } from "geojson";
import "leaflet/dist/leaflet.css";
import "leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";
import { ClipboardCopyIcon, ClipboardPasteIcon, MaximizeIcon, MinimizeIcon, Trash2Icon } from "lucide-react";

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

function FitToGeojson({ geojson }: { geojson: string }) {
  const map = useMap();

  useEffect(() => {
    try {
      const parsed = JSON.parse(geojson) as GeoJsonObject;
      const layer = L.geoJSON(parsed);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds.pad(0.1));
      }
    } catch {
      /* ignore */
    }
  }, [map, geojson]);

  return null;
}

function normalizeToGeojsonString(raw: string): string | null {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const type = parsed.type as string;
    if (type === "MultiPolygon" || type === "Polygon") {
      return raw.trim();
    }
    if (type === "Feature" && parsed.geometry) {
      return JSON.stringify(parsed.geometry);
    }
    if (type === "FeatureCollection" && Array.isArray(parsed.features)) {
      const polygons = (parsed.features as Feature<Geometry>[])
        .map((f) => f.geometry)
        .filter(
          (g): g is Extract<Geometry, { type: "Polygon" | "MultiPolygon" }> =>
            g.type === "Polygon" || g.type === "MultiPolygon",
        );
      if (polygons.length === 0) return null;
      const coordinates = polygons.flatMap((g) =>
        g.type === "MultiPolygon" ? g.coordinates : [g.coordinates],
      );
      return JSON.stringify({ type: "MultiPolygon", coordinates });
    }
    return null;
  } catch {
    return null;
  }
}

export function BoundaryEditor({
  existingGeojson,
  onGeometryChange,
  className,
}: BoundaryEditorProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [pastedGeojson, setPastedGeojson] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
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

  function handleCopyExisting() {
    if (!existingGeojson) return;
    void navigator.clipboard.writeText(existingGeojson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleApplyPaste() {
    const trimmed = pasteText.trim();
    if (!trimmed) {
      setPasteError("Paste GeoJSON content first");
      return;
    }
    const normalized = normalizeToGeojsonString(trimmed);
    if (!normalized) {
      setPasteError("Invalid GeoJSON. Expected a Polygon, MultiPolygon, Feature, or FeatureCollection.");
      return;
    }
    setPasteError(null);
    setPastedGeojson(normalized);
    onGeometryChange(normalized);
    setShowPastePanel(false);
  }

  function handleClearPasted() {
    setPastedGeojson(null);
    setPasteText("");
    onGeometryChange(null);
  }

  const parsedExisting = useMemo(() => {
    if (!existingGeojson) return null;
    try {
      return JSON.parse(existingGeojson) as GeoJsonObject;
    } catch {
      return null;
    }
  }, [existingGeojson]);

  const parsedPasted = useMemo(() => {
    if (!pastedGeojson) return null;
    try {
      return JSON.parse(pastedGeojson) as GeoJsonObject;
    } catch {
      return null;
    }
  }, [pastedGeojson]);

  if (!isMounted) {
    return (
      <div className={`flex h-[400px] items-center justify-center rounded-md border bg-muted ${className ?? ""}`}>
        Loading map...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {existingGeojson && (
          <button
            type="button"
            onClick={handleCopyExisting}
            className="inline-flex items-center gap-1.5 rounded-md border bg-muted/50 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
            title="Copy the current boundary as GeoJSON so you can edit it in geojson.io or another tool"
          >
            <ClipboardCopyIcon className="size-3.5" />
            {copied ? "Copied!" : "Copy existing boundary"}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowPastePanel((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-md border bg-muted/50 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
          title="Paste GeoJSON from an external editor like geojson.io"
        >
          <ClipboardPasteIcon className="size-3.5" />
          {showPastePanel ? "Hide paste panel" : "Paste edited GeoJSON"}
        </button>
        {pastedGeojson && (
          <button
            type="button"
            onClick={handleClearPasted}
            className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <Trash2Icon className="size-3.5" />
            Clear pasted boundary
          </button>
        )}
      </div>

      {showPastePanel && (
        <div className="space-y-2 rounded-md border bg-muted/20 p-3">
          <p className="text-xs text-muted-foreground">
            Paste GeoJSON below. Accepts Polygon, MultiPolygon, Feature, or FeatureCollection.
            Tip: copy the existing boundary above, edit it in{" "}
            <a href="https://geojson.io" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">geojson.io</a>
            {" "}or similar tools, then paste the result here.
          </p>
          <textarea
            value={pasteText}
            onChange={(e) => {
              setPasteText(e.target.value);
              setPasteError(null);
            }}
            rows={6}
            className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs"
            placeholder='{"type": "MultiPolygon", "coordinates": [...]}'
          />
          {pasteError && (
            <p className="text-xs text-destructive">{pasteError}</p>
          )}
          <button
            type="button"
            onClick={handleApplyPaste}
            className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Apply to map
          </button>
        </div>
      )}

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
          {parsedPasted && (
            <GeoJSON
              key={pastedGeojson}
              data={parsedPasted}
              style={{
                color: "#22c55e",
                weight: 2.5,
                opacity: 0.9,
                fillColor: "#22c55e",
                fillOpacity: 0.15,
              }}
            />
          )}
          <FitBounds geojson={existingGeojson} />
          {pastedGeojson && <FitToGeojson geojson={pastedGeojson} />}
          <DrawControls
            existingGeojson={existingGeojson}
            onGeometryChange={(geojson) => {
              if (geojson) {
                setPastedGeojson(null);
                setPasteText("");
              }
              onGeometryChange(geojson);
            }}
          />
        </MapContainer>

        <button
          type="button"
          onClick={() => setFullscreen((prev) => !prev)}
          className="absolute top-2 left-1/2 z-10000 flex -translate-x-1/2 items-center gap-1.5 rounded-md bg-background/90 px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur transition-colors hover:bg-background"
        >
          {fullscreen ? <MinimizeIcon className="size-3" /> : <MaximizeIcon className="size-3" />}
          {fullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen"}
        </button>

        <div className="absolute bottom-2 left-2 z-10000 rounded bg-background/80 px-2 py-1 text-xs">
          <span className="mr-3 inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-red-500" />
            Existing boundary
          </span>
          {parsedPasted ? (
            <span className="mr-3 inline-flex items-center gap-1">
              <span className="inline-block h-0.5 w-4 border-t-2 border-green-500" />
              Pasted boundary
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-0.5 w-4 border-t-2 border-blue-500" />
              Your drawing
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
