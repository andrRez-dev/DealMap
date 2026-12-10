import { type Offer } from "../../shared/types";
import { useState, useMemo, useRef, useEffect } from "react";
import { Search, RotateCcw, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import OfferCard from "../../shared/offerCard/OfferCard";

type Props = {
  offers: Offer[];
  onResetFilters: () => void;
  isPending: boolean;
  hasError: boolean;
};

export function FindOfferByName({
  offers,
  onResetFilters,
  isPending,
  hasError,
}: Props) {

  const [searchProduct, setSearchProduct] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();

  function findOfferByProductName(
    offers: Offer[],
    searchProduct: string,
  ): Offer[] {
    const query = searchProduct.trim().toLocaleLowerCase();

    if (!query) {
      return offers;
    }

    return offers.filter((offer) =>
      offer.product_name.toLocaleLowerCase().includes(query),
    );
  }

  const filteredOffers = useMemo(
    () => findOfferByProductName(offers, searchProduct),
    [offers, searchProduct],
  );

  useEffect(() => {
    const shouldFocus =
      typeof location.state === "object" &&
      location.state !== null &&
      "focusSearch" in location.state &&
      location.state.focusSearch === true;

    if (shouldFocus) {
      searchInputRef.current?.focus();
    }
  }, [location.state]);

  return (
    <>
      <div className="relative w-full min-w-0">
        <input
          ref={searchInputRef}
          type="text"
          minLength={3}
          maxLength={40}
          value={searchProduct}
          onChange={(event) => setSearchProduct(event.target.value)}
          className="my-4 h-12 w-full min-w-0 rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-3 text-base focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/15 sm:my-5 sm:h-13"
          placeholder="Search for a product"
        />
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        {searchProduct.length > 0 && (
          <button
            type="button"
            title="Clear search"
            aria-label="Clear search"
            onClick={() => {
              setSearchProduct("");
              searchInputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-gray-400 transition-colors hover:bg-green-50 hover:text-green-700"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
        <span
          aria-live="polite"
          className="text-xs font-medium text-[#68766c] sm:text-sm"
        >
          {isPending
            ? "Loading offers..."
            : hasError
              ? "Offers unavailable"
              : `${filteredOffers.length} ${filteredOffers.length === 1 ? "offer" : "offers"
              } found`}
        </span>

        <button
          type="button"
          onClick={() => {
            setSearchProduct("");
            onResetFilters();
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#e5ebe2] bg-white px-3 py-2 text-xs font-semibold text-green-700 transition-colors hover:bg-green-50 sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" />
          Reset filters
        </button>
      </div>

      {offers.length > 0 && filteredOffers.length === 0 && (
        <p className="rounded-xl border border-dashed border-[#d9e3d6] p-8 text-center text-sm">
          No matching offers.
        </p>
      )}

      <ul className="grid w-full min-w-0 grid-cols-1 gap-2 sm:gap-3">
        {filteredOffers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </ul>
    </>
  );
}
