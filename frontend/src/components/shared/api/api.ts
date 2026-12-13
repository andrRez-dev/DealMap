type ApiErrorResponse = {
  message?: string;
};

export type ApiConfigKey =
  | "VITE_FRONTEND_TOKEN"
  | "VITE_API_URL"
  | "VITE_API_ENDPOINT_USER_REGISTER"
  | "VITE_API_ENDPOINT_USER_VERIFY"
  | "VITE_API_ENDPOINT_USER_CHECK_AUTH"
  | "VITE_API_ENDPOINT_USER_RESET_PASSWORD"
  | "VITE_API_ENDPOINT_USER_CHANGE_EMAIL"
  | "VITE_API_ENDPOINT_USER_VERIFY_EMAIL"
  | "VITE_API_ENDPOINT_STORES"
  | "VITE_API_ENDPOINT_OFFERS"
  | "VITE_API_ENDPOINT_OFFER_FORM"
  | "VITE_API_ENDPOINT_OFFER_CREATE"
  | "VITE_API_ENDPOINT_OFFER_UPLOAD_PHOTO"
  | "VITE_API_ENDPOINT_OFFER_VOTES"
  | "VITE_API_ENDPOINT_FAVORITES_GET"
  | "VITE_API_ENDPOINT_FAVORITES_STORE"
  | "VITE_API_ENDPOINT_FAVORITES_DELETE"
  | "VITE_API_ENDPOINT_PRODUCT_SEARCH_BARCODE"
  | "VITE_API_ENDPOINT_PRODUCTS_SEARCH"
  | "VITE_CARTO_API_KEY";

export const API_CONFIG_KEYS = [
  "VITE_FRONTEND_TOKEN",
  "VITE_API_URL",
  "VITE_API_ENDPOINT_USER_REGISTER",
  "VITE_API_ENDPOINT_USER_VERIFY",
  "VITE_API_ENDPOINT_USER_CHECK_AUTH",
  "VITE_API_ENDPOINT_USER_RESET_PASSWORD",
  "VITE_API_ENDPOINT_USER_CHANGE_EMAIL",
  "VITE_API_ENDPOINT_USER_VERIFY_EMAIL",
  "VITE_API_ENDPOINT_STORES",
  "VITE_API_ENDPOINT_OFFERS",
  "VITE_API_ENDPOINT_OFFER_FORM",
  "VITE_API_ENDPOINT_OFFER_CREATE",
  "VITE_API_ENDPOINT_OFFER_UPLOAD_PHOTO",
  "VITE_API_ENDPOINT_OFFER_VOTES",
  "VITE_API_ENDPOINT_FAVORITES_GET",
  "VITE_API_ENDPOINT_FAVORITES_STORE",
  "VITE_API_ENDPOINT_FAVORITES_DELETE",
  "VITE_API_ENDPOINT_PRODUCT_SEARCH_BARCODE",
  "VITE_API_ENDPOINT_PRODUCTS_SEARCH",
  "VITE_CARTO_API_KEY",
] as const satisfies readonly ApiConfigKey[];

export function getMissingApiConfig(): ApiConfigKey[] {
  return API_CONFIG_KEYS.filter((key) => {
    const value = import.meta.env[key];
    return typeof value !== "string" || value.trim() === "";
  });
}

export function getApiUrl(endpoint: string | undefined): string {
  const api = import.meta.env.VITE_API_URL?.trim();
  const path = endpoint?.trim();

  if (!api) {
    throw new Error("API unavailable: VITE_API_URL is not configured.");
  }

  if (!path) {
    throw new Error("API unavailable: endpoint is not configured.");
  }

  return `${api.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export function getFrontendRequestHeaders(): HeadersInit {
  const token = import.meta.env.VITE_FRONTEND_TOKEN;

  if (!token) {
    throw new Error("Unable to retrieve the frontend authorization token.");
  }

  return {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export function getRequestHeaders(): HeadersInit {
  const token = import.meta.env.VITE_FRONTEND_TOKEN;
  const userToken = localStorage.getItem("client_token");

  if (!token || !userToken) {
    throw new Error("Unable to retrieve the authorization token.");
  }

  return {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-Client-Token": userToken,
  };
}

export async function readResponse<T>(
  response: Response,
  action: string,
): Promise<T> {
  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error(`${action}: the server returned an invalid response.`);
  }

  if (!response.ok) {
    const message = isApiErrorResponse(data) ? data.message : undefined;
    throw new Error(message || `${action} (status ${response.status}).`);
  }

  return data as T;
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    (typeof value.message === "string" || value.message === undefined)
  );
}
