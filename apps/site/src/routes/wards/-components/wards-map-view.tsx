import { useQuery } from "@tanstack/react-query";
import { wardsByLocationQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { useGeolocation } from "@/hooks/use-geolocation";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  GeoJSON,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useCallback, useEffect, useMemo, useState } from "react";
import L from "leaflet";
import type { GeoJsonObject } from "geojson";
import "leaflet/dist/leaflet.css";
import { Loader, MapPin, AlertTriangle, LocateFixed } from "lucide-react";
import type { WardWithDistance } from "@/utils/types/ward";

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

function MapDoubleClickHandler({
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
const NEIGHBOUR_COLOR = "#64748b";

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
        weight: isPrimary ? 3 : 2,
        fillColor: color,
        fillOpacity: isPrimary ? 0.18 : 0.06,
        dashArray: isPrimary ? undefined : "6 4",
      }}
      onEachFeature={(_feature, layer) => {
        layer.bindTooltip(ward.ward, {
          permanent: true,
          direction: "center",
          className: isPrimary
            ? "ward-label ward-label--primary"
            : "ward-label ward-label--neighbour",
        });
        layer.bindPopup(
          `<div style="min-width:160px">
            <strong>${ward.ward}</strong><br/>
            <span>${ward.constituency}, ${ward.county}</span><br/>
            <span style="color:${color};font-weight:600">${formatDistance(ward.distance)} away</span>
          </div>`,
        );
      }}
    />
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
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (latitude !== null && longitude !== null && coords === null) {
      setCoords({ lat: latitude, lng: longitude });
    }
  }, [latitude, longitude, coords]);

  const handleMapDoubleClick = useCallback((lat: number, lng: number) => {
    setCoords({ lat, lng });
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

  if (geoLoading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <Loader className="size-8 animate-spin text-primary" />
        <p className="text-base-content/70">Getting your location...</p>
      </div>
    );
  }

  if (geoError && !hasCoords) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <AlertTriangle className="size-8 text-warning" />
        <p className="text-base-content/70">{geoError}</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={requestLocation}>
          <LocateFixed className="size-4" />
          Retry
        </button>
      </div>
    );
  }

  if (!hasCoords) return null;

  return (
    <div className="flex h-full w-full flex-col gap-3">
      {geoError && (
        <div className="alert alert-warning alert-sm">
          <AlertTriangle className="size-4" />
          <span>Using default location (Nairobi). {geoError}</span>
          <button type="button" className="btn btn-ghost btn-xs" onClick={requestLocation}>
            Retry
          </button>
        </div>
      )}

      <div className="relative h-[70vh] w-full overflow-hidden rounded-xl border border-base-300">
        <MapContainer
          center={[coords.lat, coords.lng]}
          zoom={12}
          scrollWheelZoom
          doubleClickZoom={false}
          className="z-0 h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap lat={coords.lat} lng={coords.lng} />
          <MapDoubleClickHandler onDoubleClick={handleMapDoubleClick} />

          <Marker position={[coords.lat, coords.lng]} icon={USER_ICON}>
            <Popup>
              <div className="p-1 font-semibold">
                {coords.lat === latitude && coords.lng === longitude
                  ? "Your Location"
                  : "Selected Location"}
              </div>
            </Popup>
          </Marker>

          {wards.map((ward, idx) => (
            <WardBoundary
              key={`${ward.id}-${coords.lat}-${coords.lng}`}
              ward={ward}
              isPrimary={idx === 0}
            />
          ))}
        </MapContainer>

        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-base-100/50">
            <Loader className="size-8 animate-spin text-primary" />
          </div>
        )}

        <div className="absolute bottom-4 right-4 z-1000 flex flex-col gap-2">
          <div className="rounded-lg bg-base-100/90 px-3 py-1.5 text-xs shadow backdrop-blur">
            {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </div>
          {latitude !== null &&
            longitude !== null &&
            (coords.lat !== latitude || coords.lng !== longitude) && (
              <button
                type="button"
                className="btn btn-primary btn-sm shadow"
                onClick={() => setCoords({ lat: latitude, lng: longitude })}
              >
                <LocateFixed className="size-4" />
                My Location
              </button>
            )}
        </div>
      </div>

      <p className="text-center text-xs text-base-content/50">
        Double-click anywhere on the map to search wards near that location
      </p>

      {wards.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {wards.map((ward) => (
            <div
              key={ward.id}
              className="card card-border bg-base-100 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="card-body gap-1 p-4">
                <h3 className="card-title text-base">{ward.ward}</h3>
                <p className="text-sm opacity-70">
                  {ward.constituency}, {ward.county}
                </p>
                {ward.subCounty && (
                  <p className="text-xs opacity-50">Sub-County: {ward.subCounty}</p>
                )}
                <div className="mt-1 flex items-center gap-1 text-sm font-medium text-primary">
                  <MapPin className="size-3" />
                  {formatDistance(ward.distance)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && wards.length === 0 && error && (
        <div className="alert alert-error">
          <AlertTriangle className="size-4" />
          <span>Failed to load nearby wards.</span>
        </div>
      )}
    </div>
  );
}
