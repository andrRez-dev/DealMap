import { Heart } from "lucide-react";
import {
  QueryClient,
  useMutation,
  useQueries,
  useQueryClient,
} from "@tanstack/react-query";
import { getRequestHeaders, readResponse } from "../../shared/api";
import { use, useEffect, useEffectEvent, useState } from "react";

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

  function changeStatus() {
    if (isFavorite) {
      deleteFavorites.mutate();
    } else {
      postFavorites.mutate();
    }
  }

  const postFavorites = useMutation({
    mutationFn: async () => {
      const api = import.meta.env.VITE_API_URL;

      if (!api) {
        throw new Error("API url is not configured");
      }

      const response = await fetch(`${api}/api/favorites/store`, {
        method: "POST",
        headers: getRequestHeaders(),
        body: JSON.stringify({ offer_id: offerId }),
      });

      return readResponse<Favorites>(
        response,
        "Unable to add offer to the favorites",
      );
    },
    onSuccess: async () => {
      setIsFavorite(true);

      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const deleteFavorites = useMutation({
    mutationFn: async () => {
      const api = import.meta.env.VITE_API_URL;

      if (!api) {
        throw new Error("API url is not configured");
      }

      const response = await fetch(`${api}/api/favorites/delete`, {
        method: "DELETE",
        headers: getRequestHeaders(),
        body: JSON.stringify({ offer_id: offerId }),
      });

      return readResponse<Favorites>(
        response,
        "Unable to delete offer from the favorites",
      );
    },
    onSuccess: async () => {
      setIsFavorite(false);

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
        disabled={postFavorites.isPending}
        onClick={() => changeStatus()}
      >
        <Heart
          className={isFavorite ? "fill-red-500 text-white scale-125" : ""}
        />
      </button>

      {postFavorites.error && (
        <p role="alert">
          {postFavorites.error instanceof Error
            ? postFavorites.error.message
            : "Unable to add offer to the favorites"}
        </p>
      )}
    </div>
  );
}
