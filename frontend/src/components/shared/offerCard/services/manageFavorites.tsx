import { Heart } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getRequestHeaders, readResponse } from "../../api";
import { useEffect, useState } from "react";

type Favorites = {
  status: string;
  favorites: unknown[];
};

type Props = {
  offerId: string;
};

export default function ManageFavorites({ offerId }: Props) {
  const queryClient = useQueryClient();
  const [isFavorite, setIsFavorite] = useState(
    () => localStorage.getItem(`isFavorite:${offerId}`) === "true",
  );

  const handleFavorites = useMutation({
    mutationFn: async (shouldBeFavorite: boolean) => {
      const api = import.meta.env.VITE_API_URL;

      if (!api) {
        throw new Error("API URL is not configured");
      }

      const action = shouldBeFavorite ? "store" : "delete";
      const method = shouldBeFavorite ? "POST" : "DELETE";

      const response = await fetch(`${api}/api/favorites/${action}`, {
        method: method,
        headers: getRequestHeaders(),
        body: JSON.stringify({ offer_id: offerId }),
      });

      return readResponse<Favorites>(
        response,
        shouldBeFavorite
          ? "Unable to add an offer to the favorites"
          : "Unable to delete an offer from the favorites",
      );
    },
    onSuccess: async (_data, shouldBeFavorite) => {
      setIsFavorite(shouldBeFavorite);
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  useEffect(() => {
    localStorage.setItem(`isFavorite:${offerId}`, JSON.stringify(isFavorite));
  }, [offerId, isFavorite]);

  return (
    <div>
      <button
        type="button"
        disabled={handleFavorites.isPending}
        onClick={() => handleFavorites.mutate(!isFavorite)}
      >
        <Heart
          className={isFavorite ? "fill-red-500 text-white scale-125" : ""}
        />
      </button>

      {handleFavorites.error && (
        <p role="alert">
          {handleFavorites.error instanceof Error
            ? handleFavorites.error.message
            : "Unable to add offer to the favorites"}
        </p>
      )}
    </div>
  );
}
