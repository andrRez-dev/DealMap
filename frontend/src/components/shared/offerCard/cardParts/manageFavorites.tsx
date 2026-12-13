import { Heart } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiUrl, getRequestHeaders, readResponse } from "../../api/api";
import { useEffect, useState } from "react";
import { toast } from "sonner";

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
      const method = shouldBeFavorite ? "POST" : "DELETE";
      const endpoint = shouldBeFavorite
        ? import.meta.env.VITE_API_ENDPOINT_FAVORITES_STORE
        : import.meta.env.VITE_API_ENDPOINT_FAVORITES_DELETE;

      const response = await fetch(getApiUrl(endpoint), {
        method,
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

      toast.success(
        shouldBeFavorite ? "Added to favorites." : "Removed from favorites.",
      );

      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Unable to update favorites.",
      );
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
    </div>
  );
}
