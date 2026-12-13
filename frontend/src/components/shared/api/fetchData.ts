import { getApiUrl, getRequestHeaders, readResponse } from "./api";
import type { Category, Store, Offer } from "../types";

type StoresResponse = {
  stores?: Store[];
};

type CategoriesResponse = {
  categories?: Category[];
};

type OfferFilter = {
  storeId?: string;
  categoryId?: string;
};

type OfferResponse = {
  offers?: Offer[];
};

export async function fetchStores(): Promise<Store[]> {
  const response = await fetch(
    getApiUrl(import.meta.env.VITE_API_ENDPOINT_STORES),
    {
      headers: getRequestHeaders(),
    },
  );
  const data = await readResponse<StoresResponse>(
    response,
    "Unable to load stores",
  );

  if (!Array.isArray(data.stores)) {
    throw new Error("The server did not return a list of stores.");
  }

  return data.stores;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(
    getApiUrl(import.meta.env.VITE_API_ENDPOINT_OFFER_FORM),
    {
      headers: getRequestHeaders(),
    },
  );
  const data = await readResponse<CategoriesResponse>(
    response,
    "Unable to load categories",
  );

  if (!Array.isArray(data.categories)) {
    throw new Error("The server did not return a list of categories.");
  }

  return data.categories;
}

export async function fetchOffers(filter?: OfferFilter): Promise<Offer[]> {
  const params = new URLSearchParams();

  if (filter?.storeId) {
    params.set("store_id", filter.storeId);
  }
  if (filter?.categoryId) {
    params.set("category_id", filter.categoryId);
  }

  const query = params.toString();

  const endpoint = import.meta.env.VITE_API_ENDPOINT_OFFERS;
  const url = getApiUrl(endpoint);
  const response = await fetch(`${url}${query ? `?${query}` : ""}`, {
    headers: getRequestHeaders(),
  });

  const data = await readResponse<Offer[] | OfferResponse>(
    response,
    "Unable to load the offers",
  );

  let offers: Offer[] | undefined;

  if (Array.isArray(data)) {
    offers = data;
  } else if (
    typeof data === "object" &&
    data !== null &&
    "offers" in data &&
    Array.isArray(data.offers)
  ) {
    offers = data.offers;
  }

  if (!offers) {
    throw new Error("Server did not return the list of offers");
  }

  return offers;
}
