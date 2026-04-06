import { useCallback, useEffect, useState } from "react";

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
}

interface UseGeolocationOptions {
  lazy?: boolean;
}

const INITIAL_STATE: GeolocationState = {
  latitude: null,
  longitude: null,
  error: null,
  loading: false,
};

const KENYA_DEFAULT = { latitude: -1.2921, longitude: 36.8219 };

export function useGeolocation(options?: UseGeolocationOptions) {
  const lazy = options?.lazy ?? false;
  const [state, setState] = useState<GeolocationState>({
    ...INITIAL_STATE,
    loading: !lazy,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState({
        ...KENYA_DEFAULT,
        error: "Geolocation is not supported by your browser",
        loading: false,
      });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
          loading: false,
        });
      },
      (err) => {
        setState({
          ...KENYA_DEFAULT,
          error: err.message,
          loading: false,
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }, []);

  useEffect(() => {
    if (!lazy) {
      requestLocation();
    }
  }, [lazy, requestLocation]);

  return { ...state, requestLocation };
}
