import { useQuery } from "@tanstack/react-query";
import { wardsByLocationQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { useGeolocation } from "@/hooks/use-geolocation";
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import type { GeoJsonObject } from "geojson";
import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Landmark,
  LocateFixed,
  Loader,
  MapPin,
  MaximizeIcon,
  MinimizeIcon,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WardWithDistance } from "@/utils/types/ward";
import { Link } from "@tanstack/react-router";

const USER_ICON = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [30, 48],
  iconAnchor: [15, 48],
  popupAnchor: [1, -38],
  shadowSize: [48, 48],
});

L.Marker.prototype.options.icon = USER_ICON;

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [map, lat, lng]);
  return null;
}

function DoubleClickHandler({
  onDoubleClick,
}: {
  onDoubleClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    dblclick(e) {
      onDoubleClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

const PRIMARY_COLOR = "#2563eb";
const NEIGHBOUR_COLOR = "#8b5cf6";

function WardBoundary({ ward, isPrimary }: { ward: WardWithDistance; isPrimary: boolean }) {
  const geojsonData = useMemo<GeoJsonObject | null>(() => {
    try {
      return JSON.parse(ward.geojson) as GeoJsonObject;
    } catch {
      return null;
    }
  }, [ward.geojson]);

  const color = isPrimary ? PRIMARY_COLOR : NEIGHBOUR_COLOR;

  if (!geojsonData) return null;

  return (
    <GeoJSON
      data={geojsonData}
      style={{
        color,
        weight: isPrimary ? 3 : 1.5,
        fillColor: color,
        fillOpacity: isPrimary ? 0.18 : 0.08,
      }}
      onEachFeature={(_feature, layer) => {
        layer.bindTooltip(ward.name, {
          permanent: true,
          direction: "center",
          className: isPrimary ? "ward-label ward-label--primary" : "ward-label ward-label--neighbour",
        });
        layer.bindPopup(
          `<div style="min-width:160px">
            <strong>${ward.name}</strong><br/>
            <span>${ward.constituency}, ${ward.county}</span><br/>
            <span style="color:${color};font-weight:600">${formatDistance(ward.distance)} away</span>
          </div>`,
        );
      }}
    />
  );
}

interface RepresentativeSlotProps {
  level: string;
  title: string;
  area: string;
}

function RepresentativeSlot({ level, title, area }: RepresentativeSlotProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/20 bg-muted/20 px-3 py-2.5 md:px-4 md:py-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border/30 bg-muted/40 md:size-10">
        {title === "Governor" ? (
          <Landmark className="size-4 text-muted-foreground/60 md:size-5" />
        ) : (
          <User className="size-4 text-muted-foreground/60 md:size-5" />
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-muted-foreground/40 md:text-base">TBD</p>
        <p className="truncate text-[10px] text-muted-foreground/50 md:text-xs">
          {title} · {level} — {area}
        </p>
      </div>
    </div>
  );
}

export function WardsMapView() {
  const {
    latitude,
    longitude,
    error: geoError,
    loading: geoLoading,
    requestLocation,
  } = useGeolocation();
  const [userOverride, setUserOverride] = useState<{ lat: number; lng: number } | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  const coords = userOverride ?? (latitude !== null && longitude !== null ? { lat: latitude, lng: longitude } : null);

  const handleMapDoubleClick = useCallback((lat: number, lng: number) => {
    setUserOverride({ lat, lng });
  }, []);

  const hasCoords = coords !== null;

  const { data, isLoading, error } = useQuery(
    wardsByLocationQueryOptions({
      lat: coords?.lat ?? 0,
      lng: coords?.lng ?? 0,
      limit: 10,
      enabled: hasCoords,
    }),
  );

  const wards = useMemo(() => data?.data ?? [], [data]);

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

  if (geoLoading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <Loader className="size-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Getting your location...</p>
      </div>
    );
  }

  if (!hasCoords) return null;

  const isCustomLocation = userOverride !== null;

  const primaryWard = wards[0];
  const neighbors = wards.slice(1);

  const mapElement = (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-9999"
          : "relative h-56 w-56 overflow-hidden rounded-xl border md:h-72 md:w-80"
      }
      style={fullscreen ? { height: "100dvh", width: "100vw" } : undefined}
    >
      {fullscreen && (
        <div className="absolute inset-0 z-0 bg-background" />
      )}
      <MapContainer
        ref={mapRef}
        center={[coords.lat, coords.lng]}
        zoom={12}
        scrollWheelZoom
        doubleClickZoom={false}
        style={{ height: "100%", width: "100%", position: "relative", zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap lat={coords.lat} lng={coords.lng} />
        <DoubleClickHandler onDoubleClick={handleMapDoubleClick} />

        <Marker position={[coords.lat, coords.lng]} icon={USER_ICON}>
          <Popup>
            <div style={{ minWidth: 140 }}>
              <strong>{isCustomLocation ? "Selected Location" : "Your Location"}</strong>
              <br />
              <span style={{ fontSize: 12, opacity: 0.7 }}>
                {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
              </span>
            </div>
          </Popup>
        </Marker>

        {wards.map((ward, idx) => (
          <WardBoundary key={`${ward.id}-${coords.lat}-${coords.lng}`} ward={ward} isPrimary={idx === 0} />
        ))}
      </MapContainer>

      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50">
          <Loader className="size-8 animate-spin text-primary" />
        </div>
      )}

      <button
        type="button"
        onClick={() => setFullscreen((prev) => !prev)}
        className="absolute top-2 left-1/2 z-10000 -translate-x-1/2 rounded-md bg-background/90 px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur transition-colors hover:bg-background flex items-center gap-1.5"
      >
        {fullscreen ? <MinimizeIcon className="size-3" /> : <MaximizeIcon className="size-3" />}
        {fullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen"}
      </button>

      <div className="absolute top-2 right-2 z-10000">
        <Button
          variant={isCustomLocation ? "default" : "secondary"}
          size="icon"
          className="size-8 border shadow-md"
          title="Recenter to my location"
          onClick={() => {
            setUserOverride(null);
            requestLocation();
          }}
        >
          <LocateFixed className="size-4" />
        </Button>
      </div>

      <div className="absolute bottom-2 left-2 z-10000 max-w-[60%] rounded-md bg-background/80 px-2.5 py-1.5 text-[10px] leading-tight text-muted-foreground/70 shadow backdrop-blur">
        {isCustomLocation
          ? `Selected: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`
          : "Location may be approximate on desktop. Double-click the map to pin your exact spot."}
      </div>
    </div>
  );

  const primarySection = primaryWard ? (
    <div className="flex flex-col gap-3 md:gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-extrabold tracking-tight md:text-4xl">
            {primaryWard.name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground md:text-base">
            <span className="text-muted-foreground/50">County:</span> {primaryWard.county}
            {" · "}
            <span className="text-muted-foreground/50">Constituency:</span> {primaryWard.constituency}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary md:px-4 md:py-2 md:text-base">
          <MapPin className="size-3.5 md:size-4" />
          {formatDistance(primaryWard.distance)}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <RepresentativeSlot level="Ward" title="MCA" area={primaryWard.name} />
        <RepresentativeSlot level="Constituency" title="MP" area={primaryWard.constituency} />
        <RepresentativeSlot level="County" title="Governor" area={primaryWard.county} />
      </div>
    </div>
  ) : (
    !isLoading &&
    error && (
      <div className="flex items-center gap-2 text-sm text-destructive">
        <AlertTriangle className="size-4" />
        <span>Failed to load nearby wards.</span>
      </div>
    )
  );

  const neighborsSection = neighbors.length > 0 && (
    <div className="flex min-h-0 flex-col gap-1.5">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
        Nearby wards
      </span>
      <div className="flex flex-wrap gap-2 pb-1">
        {neighbors.map((ward) => (
          <Link
            key={ward.id}
            to="/wards/$wardId"
            params={{ wardId: String(ward.id) }}
            className="flex grow items-center justify-between gap-3 rounded-xl border border-border/30 bg-primary/20 px-4 py-3 transition-colors hover:bg-primary/30 md:px-5 md:py-4"
          >
            <div className="min-w-0">
              <span className="text-sm font-semibold md:text-base">{ward.name}</span>
              <p className="truncate text-xs text-muted-foreground md:text-sm">
                {ward.constituency}, {ward.county}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary md:text-sm">
              <MapPin className="size-3 md:size-3.5" />
              {formatDistance(ward.distance)}
            </span>
          </Link>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground/50">
        Double-click the map to search a different location
      </p>
    </div>
  );

  return (
    <div className="flex h-full w-full flex-col">
      {geoError && (
        <div className="shrink-0 flex items-center gap-2 bg-warning/10 px-4 py-2 text-sm text-warning">
          <AlertTriangle className="size-4 shrink-0" />
          <span>Using default location (Nairobi). {geoError}</span>
          <Button variant="ghost" size="sm" onClick={requestLocation}>
            Retry
          </Button>
        </div>
      )}

      <div className="hidden md:flex flex-col gap-4 px-4 py-3">
        <div className="flex items-start gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">{primarySection}</div>
          <div className="shrink-0">{mapElement}</div>
        </div>
        {neighborsSection}
      </div>
      <div className="flex flex-col gap-3 px-4 py-3 md:hidden">
        {primarySection}
        {mapElement}
        {neighborsSection}
      </div>
    </div>
  );
}
