import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SearchCode, Plus } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { fetchOffers } from "../shared/fetchData";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import MapPreview from "../shared/MapPreview";
import StoreDistance from "../shared/StoreDistance";
import OfferCountdown from "../shared/OfferCountdown";
import OfferSkeleton from "../shared/OfferSkeleton";
import OfferSavings from "../shared/OfferSavings";
import ProductIcon from "../shared/ProductIcon";

function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) {
    return { text: "Good morning", emoji: "🌄" };
  }

  if (hour >= 12 && hour < 18) {
    return { text: "Good afternoon", emoji: "☀️" };
  }

  if (hour >= 18 && hour < 22) {
    return { text: "Good evening", emoji: "🌇" };
  }

  return { text: "Good evening", emoji: "🌃" };
}

export default function HomeContent() {
  const { userName } = useOutletContext<{
    userName: string;
  }>();

  const greeting = getGreeting(new Date().getHours());

  const firstName = userName?.trim().split(/\s+/)[0] || "";
  const reduceMotion = useReducedMotion();
  const {
    data: offers = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["offers"],
    queryFn: () => fetchOffers(),
  });

  useEffect(() => {
    if (error) {
      toast.error(error.message, {
        id: "home-offers-error",
      });
    }
  }, [error]);

  const [dateLabel] = useState(() => {
    const date = new Date();

    return {
      weekday: new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
      }).format(date),
      dayAndMonth: new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
      }).format(date),
    };
  });

  const latestOffer = [...offers]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 3);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-4 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6 lg:flex-row lg:gap-6 lg:px-8 lg:py-3">
      <div className="w-full min-w-0 lg:flex-1">
        <p className="text-gray-700">
          {dateLabel.weekday}, {dateLabel.dayAndMonth}
        </p>

        <h1 className="mt-2 wrap-break-word text-xl font-bold leading-tight text-[#26332a] sm:text-2xl lg:text-3xl">
          {greeting.text}
          {firstName ? `, ${firstName}` : ""}! {greeting.emoji}
        </h1>

        <p className="mt-1 text-xs text-[#68766c] sm:text-sm">
          Discover the best deals near you.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 sm:mt-5">
          <p className="text-lg font-medium">Deals nearby</p>
        </div>

        <MapPreview offers={offers} />
      </div>

      <div className="flex w-full min-w-0 flex-col lg:mt-4 lg:flex-1">
        <Link
          to="/main/search"
          state={{ focusSearch: true }}
          className="relative block w-full min-w-0"
        >
          <SearchCode
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
          />

          <div className="w-full min-w-0 rounded-lg border border-gray-400 bg-white py-3.5 pl-12 pr-4 text-sm cursor-text sm:py-4 sm:text-base">
            <p className="text-gray-500">Search products or stores</p>
          </div>
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 sm:mt-5">
          <p className="text-lg font-medium">Available offers</p>

          <Link to="/main/search">
            <p className="font-medium text-green-700 cursor-pointer hover:underline">
              View all
            </p>
          </Link>
        </div>

        <div className="mt-3 flex min-w-0 flex-col gap-3" id="offers">
          {isPending && (
            <OfferSkeleton count={3} compact />
          )}

          {!isPending &&
            !error?.message &&
            latestOffer.map((offer, index) => (
              <motion.article
                key={offer.id}
                initial={reduceMotion ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.35,
                  delay: reduceMotion ? 0 : index * 0.1,
                  ease: "easeOut",
                }}
                className="grid min-w-0 grid-cols-[max-content_minmax(0,1fr)_minmax(0,auto)] items-center gap-2 rounded-2xl border border-[#edf0eb] bg-white p-2.5 shadow-sm sm:grid-cols-[max-content_minmax(0,1fr)_minmax(0,auto)] sm:gap-3 sm:p-4"
              >
                <div className="relative grid h-12 w-12 place-items-center rounded-xl bg-[#f7eee6] text-2xl sm:h-16 sm:w-16 sm:text-3xl">
                  <ProductIcon
                    productName={offer.product_name}
                    categoryName={offer.category_name}
                    photoUrl={offer.product_photo}
                  />

                  {offer.discount_percent &&
                    Number(offer.discount_percent) > 0 && (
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
                    <div className="mt-1 wrap-break-words text-[10px] text-[#7a857e] sm:text-xs">
                      {offer.store_name}
                      {offer.store_address ? ` · ${offer.store_address}` : ""}
                      {offer.store_city ? ` · ${offer.store_city}` : ""}
                    </div>
                  )}

                  <div>
                    <StoreDistance offer={offer} />
                  </div>

                  {offer.created_at && (
                    <div className="mt-1.25 inline-flex items-center gap-1 text-[9px] font-semibold text-[#42815b] min-[900px]:text-[10px]">
                      <i className="h-1.25 w-1.25 rounded-full bg-[#57b36d]" />
                      Recently added
                    </div>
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
              </motion.article>
            ))}

          {!isPending && !error?.message && latestOffer.length === 0 && (
            <p className="rounded-xl border border-dashed border-[#d9e3d6] bg-white p-8 text-center text-sm text-gray-500">
              No offers available yet.
            </p>
          )}
        </div>

        <Link
          to="/main/add"
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-green-950 px-5 font-medium text-white transition-colors hover:bg-green-800 lg:ml-auto lg:w-auto"
        >
          <Plus className="mr-2 scale-95 text-lime-300" />
          Add Deal
        </Link>
      </div>
    </div>
  );
}
