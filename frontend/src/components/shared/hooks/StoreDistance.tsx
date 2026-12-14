import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "lucide-react";
import { fetchStores } from "../api/fetchData";
import type { Offer, Store } from "../types";

type Position = {
  latitude: number;
  longitude: number;
};

type LocationData = {
  position: Position | null;
  status: "loading" | "ready" | "unavailable";
  stores: Store[];
  storesResolved: boolean;
};

const LocationContext = createContext<LocationData>({
  position: null,
  status: "loading",
  stores: [],
  storesResolved: false,
});
export function useUserLocation() {
  return useContext(LocationContext).position;
}
export function useLocationStatus() {
  return useContext(LocationContext).status;
}
export function useStores() {
  const { stores } = useContext(LocationContext);
  return stores;
}
export function useStoresResolved() {
  return useContext(LocationContext).storesResolved;
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [position, setPosition] = useState<Position | null>(null);
  const [status, setStatus] = useState<LocationData["status"]>("loading");
  const { data: stores = [], isPending, error } = useQuery({
    queryKey: ["stores"],
    queryFn: fetchStores,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus("unavailable");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setPosition({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setStatus("ready");
      },
      () => {
        setPosition(null);
        setStatus("unavailable");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 30000,
        timeout: 10000,
      },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        position,
        status,
        stores,
        storesResolved: !isPending || Boolean(error),
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

function getDistance(from: Position, to: Position): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const earthRadius = 6371;

  const latitudeDifference = toRadians(to.latitude - from.latitude);

  const longitudeDifference = toRadians(to.longitude - from.longitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return 2 * earthRadius * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

export function getOfferDistance(
  offer: Offer,
  stores: Store[],
  position: Position | null,
): number | null {
  if (!position) return null;

  const store = stores.find(
    (store) =>
      store.name === offer.store_name &&
      store.address === offer.store_address &&
      store.city === offer.store_city,
  );

  if (!store) return null;

  const latitude = Number(store.latitude);
  const longitude = Number(store.longitude);

  if (
    store.latitude == null ||
    store.longitude == null ||
    String(store.latitude).trim() === "" ||
    String(store.longitude).trim() === "" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    return null;
  }

  return getDistance(position, {
    latitude,
    longitude,
  });
}

function formatDistance(distance: number): string {
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`;
  }

  return `${distance.toFixed(1)} km`;
}

export default function StoreDistance({ offer }: { offer: Offer }) {
  const { position, stores } = useContext(LocationContext);

  const distance = getOfferDistance(offer, stores, position);

  if (distance === null) return null;

  return (
    <span
      title="Straight-line distance to the store"
      className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-green-700 sm:text-xs"
    >
      <Navigation aria-hidden="true" className="h-3 w-3 shrink-0" />
      {formatDistance(distance)} away
    </span>
  );
}
