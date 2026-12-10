import { Wallet } from "lucide-react";
import type { Offer } from "./types";

type Props = {
    offer: Offer;
    compact?: boolean;
};

export default function OfferSavings({
    offer,
    compact = false,
}: Props) {
    if (
        offer.original_price == null ||
        String(offer.original_price).trim() === ""
    ) {
        return null;
    }

    const originalPrice = Number(offer.original_price);
    const discountedPrice = Number(offer.discounted_price);

    if (
        !Number.isFinite(originalPrice) ||
        !Number.isFinite(discountedPrice) ||
        discountedPrice < 0
    ) {
        return null;
    }

    const savings =
        Math.round(originalPrice * 100) -
        Math.round(discountedPrice * 100);

    if (savings <= 0) return null;

    const formattedSavings = (savings / 100).toFixed(2);

    return (
        <div
            className={`inline-flex w-fit items-center gap-1.5 font-semibold text-green-700 ${compact
                    ? "mt-1 text-[10px] sm:text-xs"
                    : "rounded-lg bg-[#edf7ed] px-3 py-2 text-xs sm:text-sm"
                }`}
        >
            <Wallet
                aria-hidden="true"
                className={
                    compact
                        ? "h-3 w-3 shrink-0"
                        : "h-4 w-4 shrink-0"
                }
            />

            You save €{formattedSavings}
        </div>
    );
}