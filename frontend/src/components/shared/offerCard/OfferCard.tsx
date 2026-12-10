import { Clock3, MapPin, Tag } from "lucide-react";
import { type Offer } from "../types";
import ManageVotes from "./services/manageVotes";
import ManageFavorites from "./services/manageFavorites";
import { motion, useReducedMotion } from "motion/react";

type Props = {
  offer: Offer;
};

export default function OfferCard({ offer }: Props) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.li
  initial={reduceMotion ? false : { opacity: 0 }}
  whileInView={{ opacity: 1 }}
  viewport={{ once: true, amount: 0.1 }}
  transition={{
    duration: reduceMotion ? 0 : 0.35,
    ease: "easeOut",
  }}
   className="flex min-h-32 w-full min-w-0 flex-col justify-between gap-3 rounded-xl border border-[#e5ebe2] bg-white p-3 shadow-[0_4px_16px_#263c2a0a] transition-shadow hover:shadow-[0_8px_24px_#263c2a12] sm:gap-5 sm:rounded-2xl sm:p-5">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-2 sm:gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#edf4eb] text-green-800 sm:h-10 sm:w-10 sm:rounded-xl">
            <Tag aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="capitalize wrap-anywhere text-sm font-semibold leading-snug text-[#26332a] sm:text-base">
              {offer.title || offer.product_name}
            </h3>
            {offer.title && offer.title !== offer.product_name && (
              <p className="mt-0.5 wrap-anywhere text-xs text-[#68766c] sm:text-sm">
                {offer.product_name}
              </p>
            )}
            <p className="mt-1 wrap-anywhere text-xs text-[#7a857e] sm:text-sm">
              {offer.store_name}
              {offer.store_brand && offer.store_brand !== offer.store_name
                ? ` · ${offer.store_brand}`
                : ""}
            </p>
          </div>
        </div>
        <ManageFavorites offerId={offer.id} />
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
          <span className="text-xs text-[#7a857e]">/ {offer.product_unit}</span>
          {offer.discount_percent && Number(offer.discount_percent) > 0 && (
            <span className="shrink-0 rounded-full bg-[#e8f5e9] px-2.5 py-1 text-xs font-bold text-green-800">
              −{offer.discount_percent}%
            </span>
          )}
        </div>
        {offer.expires_at && (
          <span className="flex items-center gap-1.5 text-xs text-[#7a857e]">
            <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
            Until {offer.expires_at}
          </span>
        )}
      </div>

      <div className="flex min-w-0 items-start gap-1.5 border-t border-[#edf0eb] pt-2 text-xs text-[#7a857e] sm:pt-3">
        <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="min-w-0 wrap-anywhere leading-relaxed">
          {[offer.store_address, offer.store_city].filter(Boolean).join(", ")}
        </span>
      </div>
      <ManageVotes
        offerId={offer.id}
        myVote={offer.my_vote?.vote ?? null}
        worksVotes={offer.works_votes}
        expiredVotes={offer.expired_votes}
      />
    </motion.li>
  );
}
