import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { divIcon } from "leaflet";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
} from "react-leaflet";
import { Link } from "react-router-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { MapPin, ArrowUpRight } from "lucide-react";
import { fetchStores } from "../../shared/api/fetchData";
import type { Offer } from "../../shared/types";
import "leaflet/dist/leaflet.css";
import LocateMe from "../../shared/hooks/LocateMe";
import { useUserLocation } from "../../shared/hooks/StoreDistance";

type MapPreviewProps = {
  offers: Offer[];
};

type UserPosition = {
  latitude: number;
  longitude: number;
};

const storeIcon = divIcon({
  className: "",
  html: renderToStaticMarkup(
    <MapPin size={26} color="#15803d" fill="#ffffff" strokeWidth={2.5} />,
  ),
  iconSize: [26, 26],
  iconAnchor: [13, 26],
  popupAnchor: [0, -26],
});

export default function MapPreview({ offers }: MapPreviewProps) {
  const cartoApiKey = import.meta.env.VITE_CARTO_API_KEY;

  const [mapPreviewUserPosition, setMapPreviewUserPosition] =
    useState<UserPosition | null>(null);
  const sharedUserPosition = useUserLocation();
  const userPosition = sharedUserPosition ?? mapPreviewUserPosition;

  const [locationError, setLocationError] = useState("");

  const {
    data: stores = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["stores"],
    queryFn: fetchStores,
  });
  useEffect(() => {
    if (error) {
      toast.error(error.message, {
        id: "map-stores-error",
      });
    }
  }, [error]);

  useEffect(() => {
    if (locationError) {
      toast.warning(locationError, {
        id: "geolocation-error",
      });
    }
  }, [locationError]);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setMapPreviewUserPosition({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setLocationError("");
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Location access was denied.");
          setMapPreviewUserPosition(null);
        } else {
          setLocationError("Your location is unavailable.");
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 30000,
        timeout: 10000,
      },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const markers = stores.flatMap((store) => {
    const latitude = Number(store.latitude);
    const longitude = Number(store.longitude);

    if (
      store.latitude == null ||
      store.longitude == null ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      return [];
    }

    const storeOffers = offers.filter(
      (offer) =>
        offer.store_name === store.name &&
        offer.store_address === store.address &&
        offer.store_city === store.city,
    );

    const bestDiscount = Math.max(
      0,
      ...storeOffers.map((offer) => Number(offer.discount_percent) || 0),
    );

    return [
      {
        id: store.id,
        name: store.name,
        address: store.address,
        latitude,
        longitude,
        discount: bestDiscount,
        offersCount: storeOffers.length,
      },
    ];
  });

  return (
    <div className="relative isolate mt-3 h-62.5 w-full min-w-0 overflow-hidden rounded-[19px] border border-[#dce7d8] bg-[#e3eddf] shadow-lg sm:h-75 lg:h-95">
      <MapContainer
        center={[55.7033, 21.1443]}
        zoom={12}
        zoomControl={true}
        dragging={true}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        touchZoom={true}
        boxZoom={true}
        keyboard={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          subdomains="abcd"
          url={`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${cartoApiKey}`}
        />

        {/* Store markers */}
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.latitude, marker.longitude]}
            icon={
              marker.discount > 0
                ? divIcon({
                    className: "",
                    html: `
                      <div style="
                        background: #15803d;
                        color: white;
                        border: 2px solid white;
                        border-radius: 10px;
                        padding: 4px 7px;
                        font-size: 11px;
                        font-weight: 800;
                        white-space: nowrap;
                        text-align: center;
                        box-shadow: 0 2px 6px #0003;
                        cursor: pointer;
                      ">
                        −${marker.discount}%
                      </div>
                    `,
                    iconSize: [48, 28],
                    iconAnchor: [24, 28],
                    popupAnchor: [0, -28],
                  })
                : storeIcon
            }
            zIndexOffset={marker.discount > 0 ? 100 : 0}
            eventHandlers={{
              mouseover: (event) => event.target.openPopup(),
            }}
          >
            <Popup minWidth={160} maxWidth={220}>
              <strong className="text-sm text-gray-900">{marker.name}</strong>

              {marker.address && (
                <div className="mt-1 text-xs text-gray-500">
                  {marker.address}
                </div>
              )}

              <div className="mt-2 text-sm font-bold text-green-700">
                {marker.discount > 0
                  ? `Best discount: −${marker.discount}%`
                  : "No active discounts"}
              </div>

              <div className="mt-1 text-xs text-gray-600">
                Available offers: {marker.offersCount}
              </div>

              <Link
                to={`/main/search?store=${encodeURIComponent(marker.id)}`}
                className="mt-3 flex min-h-9 w-full items-center justify-center rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold no-underline transition-colors hover:bg-green-800"
                style={{ color: "#fff" }}
              >
                See offers
              </Link>

              <Link
                to={`/main/add?store=${encodeURIComponent(marker.id)}`}
                className="mt-2 flex min-h-9 w-full items-center justify-center rounded-lg border border-green-700 bg-white px-3 py-2 text-xs font-semibold no-underline transition-colors hover:bg-green-50"
                style={{ color: "#15803d" }}
              >
                Add offer
              </Link>
            </Popup>
          </Marker>
        ))}

        {/* User location */}
        {userPosition && (
          <CircleMarker
            center={[userPosition.latitude, userPosition.longitude]}
            radius={8}
            pane="markerPane"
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
        <LocateMe position={userPosition} />
      </MapContainer>

      {/* Map label */}
      <div className="pointer-events-none absolute right-3 top-3 z-1000 flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-green-700 shadow-md">
        <MapPin size={14} />
        Deals map
      </div>

      {/* Loading and errors */}
      {isPending && (
        <div
          role="status"
          className="absolute left-3 top-24 z-1000 rounded-lg bg-white px-3 py-2 text-xs text-gray-600 shadow-md"
        >
          Loading stores...
        </div>
      )}

      {/* Open full map */}
      <Link
        to="/main/map"
        className="absolute bottom-7 right-3 z-1000 flex items-center gap-2 rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white shadow-md transition-colors hover:bg-green-800 sm:text-sm"
      >
        Open map
        <ArrowUpRight size={16} />
      </Link>
    </div>
  );
}
