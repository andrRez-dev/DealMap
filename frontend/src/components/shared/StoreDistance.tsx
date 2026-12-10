import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "lucide-react";
import { fetchStores } from "./fetchData";
import type { Offer, Store } from "./types";

type Position = {
    latitude: number;
    longitude: number;
};

const LocationContext = createContext<Position | null>(null);
export function useUserLocation() {
    return useContext(LocationContext);
}

export function LocationProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [position, setPosition] = useState<Position | null>(null);

    useEffect(() => {
        if (!navigator.geolocation) return;

        const watchId = navigator.geolocation.watchPosition(
            ({ coords }) => {
                setPosition({
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                });
            },
            () => {
                setPosition(null);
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
        <LocationContext.Provider value={position}>
            {children}
        </LocationContext.Provider>
    );
}

function getDistance(from: Position, to: Position): number {
    const toRadians = (degrees: number) =>
        (degrees * Math.PI) / 180;

    const earthRadius = 6371;

    const latitudeDifference = toRadians(
        to.latitude - from.latitude,
    );

    const longitudeDifference = toRadians(
        to.longitude - from.longitude,
    );

    const a =
        Math.sin(latitudeDifference / 2) ** 2 +
        Math.cos(toRadians(from.latitude)) *
        Math.cos(toRadians(to.latitude)) *
        Math.sin(longitudeDifference / 2) ** 2;

    return (
        2 *
        earthRadius *
        Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))))
    );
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

export default function StoreDistance({
    offer,
}: {
    offer: Offer;
}) {
    const position = useContext(LocationContext);

    const { data: stores = [] } = useQuery({
        queryKey: ["stores"],
        queryFn: fetchStores,
        enabled: position !== null,
    });

    const distance = getOfferDistance(offer, stores, position);

    if (distance === null) return null;

    return (
        <span
            title="Straight-line distance to the store"
            className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-green-700 sm:text-xs"
        >
            <Navigation
                aria-hidden="true"
                className="h-3 w-3 shrink-0"
            />
            {formatDistance(distance)} away
        </span>
    );
}