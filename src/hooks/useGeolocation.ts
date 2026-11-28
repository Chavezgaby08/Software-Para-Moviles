import { useRef, useState } from "react";
import { Geolocation, Position } from "@capacitor/geolocation";
import { TrackPoint } from "../services/trackingStorage";

export const useGeolocation = () => {
  const [currentPosition, setCurrentPosition] = useState<Position["coords"] | null>(null);
  const [path, setPath] = useState<TrackPoint[]>([]);
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<string | null>(null);

  const getCurrentLocation = async () => {
    try {
      const perm = await Geolocation.requestPermissions();
      if (perm.location !== "granted") {
        setError("Permiso de ubicación denegado en iOS");
        return null;
      }
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });
      setCurrentPosition(pos.coords);
      setError(null);
      return pos.coords;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error obteniendo GPS");
      return null;
    }
  };

  const startTracking = async () => {
    if (watchIdRef.current) return;
    setPath([]);
    setIsTracking(true);

    const id = await Geolocation.watchPosition(
      { enableHighAccuracy: true },
      (pos, err) => {
        if (err) {
          setError(err.message);
          return;
        }
        if (pos) {
          setCurrentPosition(pos.coords);
          setPath((prev) => [
            ...prev,
            {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              timestamp: new Date().toISOString(),
              speed: pos.coords.speed,
            },
          ]);
        }
      }
    );
    watchIdRef.current = id;
  };

  const stopTracking = async () => {
    if (watchIdRef.current) {
      await Geolocation.clearWatch({ id: watchIdRef.current });
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  return {
    currentPosition,
    path,
    isTracking,
    error,
    getCurrentLocation,
    startTracking,
    stopTracking,
  };
};
