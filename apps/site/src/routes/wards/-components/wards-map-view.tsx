import { useQuery } from "@tanstack/react-query";
import { wardsByLocationQueryOptions } from "@/data-access-layer/wards/wards-query-options";
import { useGeolocation } from "@/hooks/use-geolocation";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loader, MapPin, AlertTriangle, LocateFixed } from "lucide-react";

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
    map.setView([lat, lng], 12);
  }, [map, lat, lng]);
  return null;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function WardsMapView() {
  const { latitude, longitude, error: geoError, loading: geoLoading, requestLocation } = useGeolocation();

  const hasCoords = latitude !== null && longitude !== null;

  const { data, isLoading, error } = useQuery(
    wardsByLocationQueryOptions({
      lat: latitude ?? 0,
      lng: longitude ?? 0,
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
          center={[latitude, longitude]}
          zoom={12}
          scrollWheelZoom
          className="z-0 h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap lat={latitude} lng={longitude} />

          <Marker position={[latitude, longitude]} icon={USER_ICON}>
            <Popup>
              <div className="p-1 font-semibold">Your Location</div>
            </Popup>
          </Marker>

          {wards.length > 0 && (
            <Circle
              center={[latitude, longitude]}
              radius={Math.max(...wards.map((w) => w.distance), 1000)}
              pathOptions={{
                color: "#3b82f6",
                fillColor: "#3b82f6",
                fillOpacity: 0.08,
                weight: 2,
                dashArray: "8 4",
              }}
            />
          )}
        </MapContainer>

        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-base-100/50">
            <Loader className="size-8 animate-spin text-primary" />
          </div>
        )}
      </div>

      {wards.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {wards.map((ward) => (
            <div
              key={ward.id}
              className="card card-border bg-base-100 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="card-body gap-1 p-4">
                <h3 className="card-title text-base">{ward.ward}</h3>
                <p className="text-sm opacity-70">{ward.constituency}, {ward.county}</p>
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
