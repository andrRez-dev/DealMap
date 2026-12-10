import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";

type OfferCountdownProps = {
    expiresAt: string | null;
};

function getExpirationTime(expiresAt: string): number {
    const date = expiresAt.slice(0, 10);
    const [year, month, day] = date.split("-").map(Number);

    return new Date(year, month - 1, day + 1).getTime();
}

export default function OfferCountdown({
    expiresAt,
}: OfferCountdownProps) {
    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        if (!expiresAt) return;

        setNow(Date.now());

        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearInterval(interval);
    }, [expiresAt]);

    if (!expiresAt) return null;

    const expirationTime = getExpirationTime(expiresAt);

    if (!Number.isFinite(expirationTime)) return null;

    const remaining = expirationTime - now;

    const totalSeconds = Math.max(
        0,
        Math.floor(remaining / 1000),
    );

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    let label: string;
    let color: string;

    if (remaining <= 0) {
        label = "Expired";
        color = "text-red-600";
    } else if (days > 0) {
        label = `Ends in ${days}d ${hours}h`;
        color = "text-green-700";
    } else if (hours > 0) {
        label = `Ends in ${hours}h ${minutes}m`;
        color = "text-amber-600";
    } else {
        label = `Ends in ${minutes}m ${seconds}s`;
        color = "text-red-600";
    }

    return (
        <span
            title={`Valid through ${expiresAt.slice(0, 10)}`}
            className={`inline-flex items-center gap-1 whitespace-nowrap text-[10px] font-semibold tabular-nums sm:text-xs ${color}`}
        >
            <Clock3
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
            />

            {label}
        </span>
    );
}