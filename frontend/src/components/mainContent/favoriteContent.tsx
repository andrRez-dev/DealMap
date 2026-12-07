import { useQuery } from "@tanstack/react-query";
import { getRequestHeaders, readResponse } from "../shared/api";
import OfferCard from "../shared/offerCard/OfferCard";
import { type Offer } from "../shared/types";

type FavoritesResponse = {
  favorites: Offer[];
};

async function fetchFavorites() {
  const api = import.meta.env.VITE_API_URL;

  if (!api) {
    throw new Error("API URL is not configured");
  }

  const response = await fetch(`${api}/api/favorites/get`, {
    headers: getRequestHeaders(),
  });

  const data = await readResponse<FavoritesResponse>(
    response,
    "Unable to fetch favorite offers",
  );

  if (!Array.isArray(data.favorites)) {
    throw new Error("The server did not return a list of favorite offers");
  }

  return data.favorites;
}

export default function FavoriteContent() {
  const {
    data: favorites = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => fetchFavorites(),
  });

  return (
    <div className="mx-auto min-h-full w-full min-w-0 max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-10">
      <h2 className="text-lg font-semibold text-[#26332a] sm:text-xl lg:text-2xl">Your favorites</h2>
      <p className="mb-4 mt-1 text-sm text-[#7a857e] sm:mb-5 sm:text-base">
        Your saved deals are on their way
      </p>

      {isPending && (
        <p
          className="rounded-xl border border-[#e3eae0] bg-white p-5 text-sm text-gray-500 shadow-sm"
          role="status"
        >
          Loading offers…
        </p>
      )}
      {error?.message && (
        <p
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {error.message}
        </p>
      )}

      {!isPending && !error?.message && favorites.length === 0 && (
        <p className="rounded-xl border border-dashed border-[#d9e3d6] bg-white px-3 py-6 text-center text-sm text-gray-500 sm:p-8">
          No offers available yet.
        </p>
      )}

      <ul className="grid w-full min-w-0 grid-cols-1 gap-2 sm:gap-3">
        {favorites.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </ul>
    </div>
  );
}
