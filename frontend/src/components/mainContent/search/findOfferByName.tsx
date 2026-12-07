import { type Offer } from "../../shared/types";
import { useState, useMemo, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import OfferCard from "../../shared/offerCard/OfferCard";

type Props = {
  offers: Offer[];
};

export function FindOfferByName({ offers }: Props) {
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
