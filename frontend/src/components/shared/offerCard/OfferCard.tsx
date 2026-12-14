import { MapPin } from "lucide-react";
import { type Offer } from "../types";
import { Link } from "react-router-dom";
import ManageVotes from "./cardParts/manageVotes";
import ManageFavorites from "./cardParts/manageFavorites";
import { motion, useReducedMotion } from "motion/react";
import StoreDistance from "../hooks/StoreDistance";
import OfferCountdown from "./cardParts/OfferCountdown";
import OfferSavings from "./cardParts/OfferSavings";
import ProductIcon from "./cardParts/ProductIcon";

type Props = {
  offer: Offer;
  compact?: boolean;
  showDistance?: boolean;
};

export default function OfferCard({
  offer,
  compact = false,
  showDistance = true,
}: Props) {
  const reduceMotion = useReducedMotion();
  const storeMapUrl = `/main/map?store=${encodeURIComponent(offer.store_id)}`;
  const cardClassName = compact
    ? "grid min-w-0 grid-cols-[max-content_minmax(0,1fr)_minmax(0,auto)] items-center gap-2 rounded-2xl border border-[#edf0eb] bg-white p-2.5 shadow-sm sm:gap-3 sm:p-4"
    : "flex min-h-32 w-full min-w-0 flex-col justify-between gap-3 rounded-xl border border-[#e5ebe2] bg-white p-3 shadow-[0_4px_16px_#263c2a0a] transition-shadow hover:shadow-[0_8px_24px_#263c2a12] sm:gap-5 sm:rounded-2xl sm:p-5";

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        ease: "easeOut",
      }}
      className={cardClassName}
    >
      {compact ? (
        <>
          <div className="relative grid h-12 w-12 place-items-center rounded-xl bg-[#f7eee6] text-2xl sm:h-16 sm:w-16 sm:text-3xl">
            <ProductIcon
              productName={offer.product_name}
              categoryName={offer.category_name}
              photoUrl={offer.product_photo}
            />
            {offer.discount_percent && Number(offer.discount_percent) > 0 && (
              <span className="absolute left-0.75 top-0.75 rounded-[5px] bg-[#17865a] px-1 py-0.75 text-[8px] font-extrabold text-white">
                −{offer.discount_percent}%
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="line-clamp-2 wrap-break-word text-sm font-bold leading-tight sm:text-base">
              {offer.title || offer.product_name}
            </div>
            {offer.store_name && (
              <Link
                to={storeMapUrl}
                className="mt-1 block wrap-break-words text-[10px] font-semibold text-green-700 transition-colors hover:text-green-900 hover:underline sm:text-xs"
              >
                {offer.store_name}
                {offer.store_address ? ` · ${offer.store_address}` : ""}
                {offer.store_city ? ` · ${offer.store_city}` : ""}
              </Link>
            )}
            {showDistance && <StoreDistance offer={offer} />}
            {offer.created_at && (
              <time
                dateTime={offer.created_at}
                className="mt-1 block text-[9px] text-[#7a857e] min-[900px]:text-xs"
              >
                Added{" "}
                {new Date(offer.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </time>
            )}
          </div>

          <div className="min-w-0 wrap-break-words text-right">
            <strong className="text-[15px] tracking-[-.4px] min-[900px]:text-[17px]">
              €{offer.discounted_price}
            </strong>
            {offer.original_price && (
              <del className="mt-0.5 block text-[10px] text-[#a6aea8] min-[900px]:text-[11px]">
                €{offer.original_price}
              </del>
            )}
            <OfferSavings offer={offer} compact />
            {offer.expires_at && (
              <div className="mt-1 flex justify-end">
                <OfferCountdown expiresAt={offer.expires_at} />
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-2 sm:gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f7eee6] text-2xl sm:h-12 sm:w-12 sm:rounded-xl sm:text-3xl">
                <ProductIcon
                  productName={offer.product_name}
                  categoryName={offer.category_name}
                  photoUrl={offer.product_photo}
                />
              </div>
              <div className="min-w-0">
                <h3 className="capitalize wrap-anywhere text-sm font-semibold leading-snug text-[#26332a] sm:text-base">
                  {offer.title || offer.product_name}
                </h3>
                {offer.title && offer.title !== offer.product_name && (
                  <p className="mt-0.5 wrap-anywhere text-xs text-[#68766c] sm:text-sm">
                    {offer.product_name}
                  </p>
                )}
                <Link
                  to={storeMapUrl}
                  className="mt-1 block wrap-anywhere text-xs text-[#7a857e] hover:text-green-700 hover:underline sm:text-sm"
                >
                  {offer.store_name}
                  {offer.store_brand && offer.store_brand !== offer.store_name
                    ? ` · ${offer.store_brand}`
                    : ""}
                </Link>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <ManageFavorites offerId={offer.id} />
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-3 gap-y-2 sm:gap-x-4 sm:gap-y-3">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="wrap-anywhere text-xl font-bold tracking-tight text-[#26332a] sm:text-2xl">
                {offer.discounted_price} €
              </span>
              {offer.original_price && (
                <del className="text-sm text-[#9aa49c]">
                  {offer.original_price} €
                </del>
              )}
              <span className="text-xs text-[#7a857e]">
                / {offer.product_unit}
              </span>
              {offer.discount_percent && Number(offer.discount_percent) > 0 && (
                <span className="shrink-0 rounded-full bg-[#e8f5e9] px-2.5 py-1 text-xs font-bold text-green-800">
                  −{offer.discount_percent}%
                </span>
              )}
            </div>
            <OfferCountdown expiresAt={offer.expires_at} />
          </div>

          <OfferSavings offer={offer} />

          <div className="flex min-w-0 flex-col gap-1 border-t border-[#edf0eb] pt-2 text-xs text-[#7a857e] sm:pt-3">
            <Link
              to={storeMapUrl}
              aria-label={`Show ${offer.store_name} on the map`}
              className="flex min-w-0 items-start gap-1.5 hover:text-green-700 hover:underline"
            >
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />

              <span className="min-w-0 wrap-anywhere leading-relaxed">
                {[offer.store_address, offer.store_city]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </Link>

            {showDistance && <StoreDistance offer={offer} />}
          </div>
          <ManageVotes
            offerId={offer.id}
            myVote={offer.my_vote?.vote ?? null}
            worksVotes={offer.works_votes}
            expiredVotes={offer.expired_votes}
          />
        </>
      )}
    </motion.li>
  );
}
