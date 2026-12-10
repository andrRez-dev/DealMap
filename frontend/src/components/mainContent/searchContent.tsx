import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { fetchOffers, fetchStores } from "../shared/fetchData";
import { FindOfferByName } from "./search/findOfferByName";
import StoreSelect from "./search/selectors/storeSelect";
import CategorySelect from "./search/selectors/categorySelect";
import OfferSkeleton from "../shared/OfferSkeleton";
import SortSelect, {
  type SortOption,
} from "./search/selectors/sortSelect";

import {
  useUserLocation,
  getOfferDistance,
} from "../shared/StoreDistance";

export default function SearchContent() {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedStore =
    searchParams.get("store") ?? localStorage.getItem("selectedStore") ?? "";
  const [selectedCategory, setSelectedCategory] = useState(
    () => localStorage.getItem("selectedCategory") ?? "",
  );

  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const userPosition = useUserLocation();

  const { data: stores = [] } = useQuery({
    queryKey: ["stores"],
    queryFn: fetchStores,
    enabled: userPosition !== null,
  });

  const canSortByDistance =
    userPosition !== null && stores.length > 0;

  const effectiveSortBy =
    sortBy === "nearest" && !canSortByDistance
      ? "newest"
      : sortBy;

  const {
    data: offers = [],
    isPending,
    error,
  } = useQuery({
    queryKey: [
      "offers",
      {
        storeId: selectedStore,
        categoryId: selectedCategory,
      },
    ],
    queryFn: () =>
      fetchOffers({
        storeId: selectedStore || undefined,
        categoryId: selectedCategory || undefined,
      }),
  });

  useEffect(() => {
    if (error) {
      toast.error(error.message, {
        id: "search-offers-error",
      });
    }
  }, [error]);

  const sortedOffers = useMemo(() => {
    const result = [...offers];

    switch (effectiveSortBy) {
      case "nearest": {
        const distances = new Map(
          result.map((offer) => [
            offer.id,
            getOfferDistance(offer, stores, userPosition),
          ]),
        );

        return result.sort((a, b) => {
          const first = distances.get(a.id) ?? Infinity;
          const second = distances.get(b.id) ?? Infinity;

          if (first === second) return 0;

          return first - second;
        });
      }

      case "discount":
        return result.sort(
          (a, b) =>
            (Number(b.discount_percent) || 0) -
            (Number(a.discount_percent) || 0),
        );

      case "price-low":
        return result.sort(
          (a, b) =>
            Number(a.discounted_price) -
            Number(b.discounted_price),
        );

      case "price-high":
        return result.sort(
          (a, b) =>
            Number(b.discounted_price) -
            Number(a.discounted_price),
        );

      case "newest":
      default:
        return result.sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime(),
        );
    }
  }, [offers, effectiveSortBy, stores, userPosition]);

  function resetFilters() {
    localStorage.removeItem("selectedStore");
    localStorage.removeItem("selectedCategory");

    setSearchParams({}, { replace: true });
    setSelectedCategory("");
    setSortBy("newest");
  }

  return (
    <section className="min-h-full w-full min-w-0 px-3 py-4 sm:px-6 sm:py-6 lg:px-10">
      <div className="mx-auto w-full min-w-0 max-w-7xl">
        <header className="flex min-w-0 flex-col justify-between gap-3 2xl:flex-row 2xl:items-center">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#26332a] sm:text-xl lg:text-2xl">
              Deals near you
            </h2>
            <p className="mt-1 text-sm text-[#7a857e] sm:text-base">
              Find your next great deal
            </p>
          </div>

          <div className="grid w-full min-w-0 grid-cols-1 gap-2 min-[400px]:grid-cols-2 md:grid-cols-3 sm:gap-3 2xl:w-auto">
            <StoreSelect
              setSearchParams={setSearchParams}
              selectedStore={selectedStore}
            />

            {/* CATEGORY FILTER  */}
            <CategorySelect
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
            />
            <SortSelect
              sortBy={effectiveSortBy}
              setSortBy={setSortBy}
              canSortByDistance={canSortByDistance}
            />
          </div>
        </header>

        <FindOfferByName
          offers={sortedOffers}
          onResetFilters={resetFilters}
          isPending={isPending}
          hasError={Boolean(error)}
        />

        {isPending && <OfferSkeleton count={4} />}

        {!isPending && !error?.message && offers.length === 0 && (
          <p className="rounded-xl border border-dashed border-[#d9e3d6] bg-white p-8 text-center text-sm text-gray-500">
            No offers available yet.
          </p>
        )}
      </div>
    </section>
  );
}
