import { useMap } from "react-leaflet";
import { DomEvent } from "leaflet";
import { LocateFixed } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

type Props = {
    position: {
        latitude: number;
        longitude: number;
    } | null;
};

export default function LocateMe({ position }: Props) {
    const map = useMap();
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (buttonRef.current) {
            DomEvent.disableClickPropagation(buttonRef.current);
            DomEvent.disableScrollPropagation(buttonRef.current);
        }
    }, []);

    function locateUser() {
        if (!position) {
            toast.info("Your location is not available.", {
                id: "locate-me",
            });
            return;
        }

        const center: [number, number] = [
            position.latitude,
            position.longitude,
        ];

        const zoom = Math.max(map.getZoom(), 15);

        if (
            window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
        ) {
            map.setView(center, zoom, { animate: false });
        } else {
            map.flyTo(center, zoom, {
                duration: 0.8,
            });
        }
    }

    return (
        <button
            ref={buttonRef}
            type="button"
            title="Locate me"
            aria-label="Center map on my location"
            onClick={locateUser}
            className="absolute bottom-12 left-3 z-[1000] grid h-10 w-10 cursor-pointer place-items-center rounded-lg border border-gray-200 bg-white text-green-700 shadow-md transition-colors hover:bg-green-50 active:scale-95"
        >
            <LocateFixed className="h-5 w-5" />
        </button>
    );
}