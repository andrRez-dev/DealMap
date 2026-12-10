import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { divIcon, latLngBounds } from "leaflet";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";
import { Link, useOutletContext } from "react-router-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { MapPin } from "lucide-react";
import { fetchStores, fetchOffers } from "../shared/fetchData";
import type { Store } from "../shared/types";
import "leaflet/dist/leaflet.css";
import LocateMe from "../shared/LocateMe";

type LocatedStore = Store & {
  latitude: number;
  longitude: number;
};

type MapView = {
  center: [number, number];
  zoom: number;
};

type MapOutletContext = {
  mapView: MapView | null;
  setMapView: (view: MapView) => void;
};

type UserPosition = {
  latitude: number;
  longitude: number;
};

const initialMapCenter: [number, number] = [55.7033, 21.1443];
const initialMapZoom = 13;

const storeIcon = divIcon({
  className: "",
  html: renderToStaticMarkup(
    <MapPin
      size={26}
      color="#15803d"
      fill="#ffffff"
      strokeWidth={2.5}
    />,
  ),
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

function getLocatedStores(stores: Store[]): LocatedStore[] {
  return stores
    .map((store) => ({
      ...store,
      latitude: Number(store.latitude),
      longitude: Number(store.longitude),
    }))
    .filter(
      (store) =>
        Number.isFinite(store.latitude) &&
        Number.isFinite(store.longitude) &&
        Math.abs(store.latitude) <= 90 &&
        Math.abs(store.longitude) <= 180,
    );
}

function FitStores({
  stores,
  shouldFit,
}: {
  stores: LocatedStore[];
  shouldFit: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    if (!shouldFit || stores.length === 0) {
      return;
    }

    const bounds = latLngBounds(
      stores.map((store) => [store.latitude, store.longitude]),
    );

    map.fitBounds(bounds, {
      padding: [40, 40],
      maxZoom: 15,
    });
  }, [map, stores, shouldFit]);

  return null;
}

function CaptureMapView({
  onChange,
}: {
  onChange: (view: MapView) => void;
}) {
  const map = useMap();

  useMapEvents({
    moveend: () => {
      const center = map.getCenter();

      onChange({
        center: [center.lat, center.lng],
        zoom: map.getZoom(),
      });
    },
  });

  return null;
}

export default function MapContent() {
  const cartoApiKey = import.meta.env.VITE_CARTO_API_KEY;

  const [userPosition, setUserPosition] =
    useState<UserPosition | null>(null);

  const [locationError, setLocationError] = useState("");

  const { mapView, setMapView } =
    useOutletContext<MapOutletContext>();

  // Load stores
  const {
    data: stores = [],
    isPending: isLoading,
    error,
  } = useQuery({
    queryKey: ["stores"],
    queryFn: fetchStores,
    select: getLocatedStores,
  });

  // Load offers
  const {
    data: offers = [],
    isPending: offersLoading,
    error: offersError,
  } = useQuery({
    queryKey: ["offers"],
    queryFn: () => fetchOffers(),
  });
  useEffect(() => {
    if (error) {
      toast.error(error.message, {
        id: "map-stores-error",
      });
    }
  }, [error]);

  useEffect(() => {
    if (offersError) {
      toast.error(offersError.message, {
        id: "map-offers-error",
      });
    }
  }, [offersError]);

  useEffect(() => {
    if (locationError) {
      toast.warning(locationError, {
        id: "geolocation-error",
      });
    }
  }, [locationError]);

  // User geolocation
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError(
        "Geolocation is not supported by this browser.",
      );
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setUserPosition({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setLocationError("");
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Location access was denied.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError(
            "Your location is currently unavailable.",
          );
        } else {
          setLocationError(
            "Unable to determine your location.",
          );
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 30_000,
        timeout: 10_000,
      },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return (
    <section
      aria-label="Interactive map"
      className="relative isolate h-full w-full min-h-0 min-w-0 p-2 sm:p-3 md:p-4"
    >

      {!error && !isLoading && stores.length === 0 && (
        <p className="absolute left-4 right-16 top-4 z-1000 rounded-lg bg-white px-3 py-2 text-xs text-gray-700 shadow sm:left-6 sm:top-6 sm:text-sm">
          No stores with valid coordinates found.
        </p>
      )}

      <MapContainer
        center={mapView?.center ?? initialMapCenter}
        zoom={mapView?.zoom ?? initialMapZoom}
        scrollWheelZoom
        zoomControl={false}
        className="h-full min-h-0 w-full min-w-0 overflow-hidden rounded-xl border border-[#d9e4d7] shadow-[0_8px_24px_#263c2a0a] sm:rounded-[20px]"
      >
        <ZoomControl position="topright" />
        <LocateMe position={userPosition} />

        <CaptureMapView onChange={setMapView} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          subdomains="abcd"
          url={`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${cartoApiKey}`}
        />

        <FitStores
          stores={stores}
          shouldFit={!mapView}
        />

        {/* User location */}
        {userPosition && (
          <CircleMarker
            center={[
              userPosition.latitude,
              userPosition.longitude,
            ]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#4285F4",
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Popup>Your location</Popup>
          </CircleMarker>
        )}

        {/* Store markers */}
        {stores.map((store) => {
          const storeOffers = offers.filter(
            (offer) =>
              offer.store_name === store.name &&
              offer.store_address === store.address &&
              offer.store_city === store.city,
          );

          const bestDiscount = Math.max(
            0,
            ...storeOffers.map(
              (offer) => Number(offer.discount_percent) || 0,
            ),
          );

          return (
            <Marker
              key={store.id}
              position={[store.latitude, store.longitude]}
              icon={storeIcon}
              eventHandlers={{
                mouseover: (event) => event.target.openPopup(),
              }}
            >
              <Popup minWidth={160} maxWidth={220}>
                <strong className="text-sm text-gray-900">
                  {store.name}
                </strong>

                {store.address && (
                  <div className="mt-1 text-xs text-gray-500">
                    {store.address}
                  </div>
                )}

                {offersLoading ? (
                  <div className="mt-2 text-xs text-gray-500">
                    Loading offers...
                  </div>
                ) : offersError ? (
                  <div className="mt-2 text-xs text-red-600">
                    Unable to load offers.
                  </div>
                ) : (
                  <>
                    <div className="mt-2 text-sm font-bold text-green-700">
                      {bestDiscount > 0
                        ? `Best discount: −${bestDiscount}%`
                        : "No active discounts"}
                    </div>

                    <div className="mt-1 text-xs text-gray-600">
                      Available offers: {storeOffers.length}
                    </div>
                  </>
                )}

                {storeOffers.length > 0 && (
                  <Link
                    to={`/main/search?store=${encodeURIComponent(store.id)}`}
                    className="mt-3 flex min-h-9 w-full items-center justify-center rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold no-underline transition-colors hover:bg-green-800"
                    style={{ color: "#fff" }}
                  >
                    See offers
                  </Link>
                )}

                <Link
                  to={`/main/add?store=${encodeURIComponent(store.id)}`}
                  className="mt-2 flex min-h-9 w-full items-center justify-center rounded-lg border border-green-700 bg-white px-3 py-2 text-xs font-semibold no-underline transition-colors hover:bg-green-50"
                  style={{ color: "#15803d" }}
                >
                  Add offer
                </Link>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </section>
  );
}