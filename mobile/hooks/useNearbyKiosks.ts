import { useEffect, useRef, useState, useCallback } from "react";
import * as Location from "expo-location";
import { fetchKiosks, Kiosk } from "../lib/kiosks";

export interface KioskWithDistance extends Kiosk {
  distanceKm: number | null;
  isOpen: boolean;
}

const LOCATION_TIMEOUT_MS = 15000;

function toRad(value: number) {
  return (value * Math.PI) / 180;
}

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function isKioskOpenNow(
  openTime: string,
  closeTime: string,
  now: Date,
): boolean {
  const [openH, openM] = openTime.split(":").map(Number);
  const [closeH, closeM] = closeTime.split(":").map(Number);
  const openMinutes = openH * 60 + (openM || 0);
  const closeMinutes = closeH * 60 + (closeM || 0);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return nowMinutes >= openMinutes && nowMinutes < closeMinutes;
}

export function formatDistance(distanceKm: number | null): string {
  if (distanceKm == null) return "--";

  return distanceKm < 1
    ? `${Math.round(distanceKm * 1000)} m`
    : `${distanceKm.toFixed(1)} km`;
}

function formatTime12h(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;

  return `${hour12}:${(m || 0).toString().padStart(2, "0")} ${period}`;
}

export function formatHours(openTime: string, closeTime: string): string {
  return `${formatTime12h(openTime)} – ${formatTime12h(closeTime)}`;
}

/**
 * Fetches every kiosk from the backend, resolves the device's current
 * location, computes distance to each kiosk (geocoding its address only if
 * lat/lng aren't stored yet — cached per kiosk id so it only happens once),
 * and returns them sorted nearest-first. With one kiosk in the database,
 * that kiosk is trivially "nearest" — this scales to N kiosks with zero
 * changes needed in any component that consumes this hook.
 */
export function useNearbyKiosks() {
  const [kiosks, setKiosks] = useState<KioskWithDistance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const geocodeCache = useRef<
    Map<string, { latitude: number; longitude: number }>
  >(new Map());

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchKiosks();
      const raw = result.data;
      setStale(result.stale);
      setUpdatedAt(result.updatedAt);

      const { status } = await Location.requestForegroundPermissionsAsync();
      let userCoords: { latitude: number; longitude: number } | null = null;

      if (status === "granted") {
        try {
          const position = await new Promise<Location.LocationObject>(
            (resolve, reject) => {
              const timer = setTimeout(
                () => reject(new Error("Location request timed out")),
                LOCATION_TIMEOUT_MS,
              );

              Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
              })
                .then((res) => {
                  clearTimeout(timer);
                  resolve(res);
                })
                .catch((err) => {
                  clearTimeout(timer);
                  reject(err);
                });
            },
          );

          userCoords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
        } catch (err) {
          console.log("Unable to fetch device location", err);
        }
      }

      const now = new Date();

      const withDistance: KioskWithDistance[] = await Promise.all(
        raw.map(async (k) => {
          let lat = k.latitude;
          let lng = k.longitude;

          if (lat == null || lng == null) {
            let cached = geocodeCache.current.get(k.id);

            if (!cached) {
              try {
                const geocoded = await Location.geocodeAsync(k.address);

                if (geocoded.length > 0) {
                  cached = {
                    latitude: geocoded[0].latitude,
                    longitude: geocoded[0].longitude,
                  };
                  geocodeCache.current.set(k.id, cached);
                }
              } catch (err) {
                console.log("Unable to geocode kiosk address", k.address, err);
              }
            }

            if (cached) {
              lat = cached.latitude;
              lng = cached.longitude;
            }
          }

          const distanceKm =
            userCoords && lat != null && lng != null
              ? getDistanceKm(
                  userCoords.latitude,
                  userCoords.longitude,
                  lat,
                  lng,
                )
              : null;

          return {
            ...k,
            distanceKm,
            isOpen: isKioskOpenNow(k.openTime, k.closeTime, now),
          };
        }),
      );

      withDistance.sort((a, b) => {
        if (a.distanceKm == null && b.distanceKm == null) return 0;

        if (a.distanceKm == null) return 1;

        if (b.distanceKm == null) return -1;

        return a.distanceKm - b.distanceKm;
      });

      if (isMounted.current) setKiosks(withDistance);
    } catch (err) {
      console.log("Failed to load kiosks", err);

      if (isMounted.current)
        setError(err instanceof Error ? err.message : "Failed to load kiosks.");
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { kiosks, loading, error, stale, updatedAt, refresh };
}
