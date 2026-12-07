import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRequestHeaders, readResponse } from "../shared/api";
import { fetchCategories, fetchStores } from "../shared/fetchData";
import OfferFields from "./addOffer/components/OfferFields";
import ProductFields from "./addOffer/components/ProductFields";
import type { BarcodeSearchResult } from "./addOffer/components/ProductBarcodeField";
import useProductSearch from "./addOffer/useProductSearch";
import type { ProductDraft, Product } from "./addOffer/types";

type CreateOfferResponse = {
  message?: string;
};

type CreateOfferInput = {
  product:
    | { exists: true; id: string }
    | {
        exists: false;
        category_id: string;
        name: string;
        unit: string;
        barcode?: string;
      };
  store_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  expires_at: string | null;
  original_price: string;
  discounted_price: string;
  discount_percent: number;
};

function emptyProductDraft(): ProductDraft {
  return {
    category_id: "",
    name: "",
    unit: "kg",
    barcode: "",
  };
}

function getToday(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateAfterDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

//
//
//
//

export default function AddOfferContent() {
  const [searchParams] = useSearchParams();
  const preferredStoreId = searchParams.get("store");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isBarcodeSearching, setIsBarcodeSearching] = useState(false);
  const queryClient = useQueryClient();

  const {
    data: stores = [],
    isPending: isStoresLoading,
    error: storesError,
  } = useQuery({
    queryKey: ["stores"],
    queryFn: fetchStores,
    select: (data) => data.filter((store) => store.is_active),
  });

  const {
    data: categories = [],
    isPending: isCategoriesLoading,
    error: categoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    select: (data) =>
      data.toSorted(
        (first, second) => Number(first.sort_order) - Number(second.sort_order),
      ),
  });

  const isLoadingForm = isStoresLoading || isCategoriesLoading;
  const formDataError = storesError ?? categoriesError;
  const errorMessage = error || formDataError?.message;

  const [isNewProduct, setIsNewProduct] = useState(false);
  const productSearch = useProductSearch(import.meta.env.VITE_API_URL);

  const [storeId, setStoreId] = useState(preferredStoreId ?? "");
  const selectedStoreId = stores.some((store) => store.id === storeId)
    ? storeId
    : "";
  const [productDraft, setProductDraft] =
    useState<ProductDraft>(emptyProductDraft);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const createOfferMutation = useMutation({
    mutationFn: async (
      body: CreateOfferInput,
    ): Promise<CreateOfferResponse> => {
      const api = import.meta.env.VITE_API_URL;

      if (!api) {
        throw new Error("The API URL is not configured.");
      }

      const response = await fetch(`${api}/api/offers/create`, {
        method: "POST",
        headers: getRequestHeaders(),
        body: JSON.stringify(body),
      });

      return readResponse<CreateOfferResponse>(
        response,
        "Unable to create offer",
      );
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["offers"] });

      setSuccess(data.message || "Offer added successfully.");
      setStoreId("");
      productSearch.reset();
      setProductDraft((draft) => ({
        ...emptyProductDraft(),
        category_id: draft.category_id,
        unit: draft.unit,
      }));
      setTitle("");
      setDescription("");
      setOriginalPrice("");
      setDiscountedPrice("");
      setExpiresAt("");
    },
    onError: (submitError: unknown) => {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create offer.",
      );
    },
  });

  const isSubmitting = createOfferMutation.isPending;

  function chooseProduct(product: Product): void {
    productSearch.selectProduct(product);
    setTitle(product.name);
    setError("");
  }

  function handleBarcodeProductFound(
    result: BarcodeSearchResult,
    barcode: string,
  ): void {
    const name = result.name_lt?.trim() || result.name_en?.trim();
    if (!name) {
      throw new Error("The barcode search returned a product without a name.");
    }

    if (result.id != null) {
      productSearch.selectProduct({
        id: String(result.id),
        name,
        name_lt: result.name_lt ?? null,
        category_id: result.category_id ?? "",
        unit: "",
      });
      setIsNewProduct(false);
      setTitle(name);
      return;
    }

    setProductDraft((draft) => ({
      ...draft,
      barcode,
      name,
      category_id: result.category_id == null ? "" : String(result.category_id),
    }));
    setTitle(name);
  }

  function changeProductMode(newProduct: boolean): void {
    if (newProduct === isNewProduct) {
      return;
    }

    setIsNewProduct(newProduct);
    productSearch.reset();
    setProductDraft((draft) => ({
      ...emptyProductDraft(),
      unit: draft.unit,
    }));
    setError("");
    setSuccess("");
  }

  function submitOffer(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isNewProduct && !productSearch.selectedProduct) {
      setError("Select an existing product or add a new one.");
      return;
    }

    const original = Number(originalPrice);
    const discounted = Number(discountedPrice);
    const validPrice = (value: string, number: number) =>
      /^\d+(?:\.\d{1,2})?$/.test(value) &&
      Number.isFinite(number) &&
      number > 0;

    if (
      !validPrice(originalPrice, original) ||
      !validPrice(discountedPrice, discounted)
    ) {
      setError(
        "Enter both prices as positive numbers with no more than two decimal places.",
      );
      return;
    }

    if (discounted >= original) {
      setError("The discounted price must be lower than the original price.");
      return;
    }

    if (isNewProduct && productDraft.name.trim().length < 3) {
      setError("Product names must contain at least 3 characters.");
      return;
    }

    if (isNewProduct && !productDraft.category_id) {
      setError("Select a product category.");
      return;
    }

    const discountPercent = Math.max(
      1,
      Math.round(((original - discounted) / original) * 100),
    );
    const product: CreateOfferInput["product"] = productSearch.selectedProduct
      ? {
          exists: true,
          id: productSearch.selectedProduct.id,
        }
      : {
          exists: false,
          category_id: productDraft.category_id,
          name: productDraft.name.trim(),
          unit: productDraft.unit,
          ...(productDraft.barcode.trim()
            ? { barcode: productDraft.barcode.trim() }
            : {}),
        };

    const body = {
      product,
      store_id: selectedStoreId,
      title: title.trim(),
      description: description.trim() || null,
      starts_at: getToday(),
      expires_at: expiresAt || null,
      original_price: original.toFixed(2),
      discounted_price: discounted.toFixed(2),
      discount_percent: discountPercent,
    };

    createOfferMutation.mutate(body);
  }

  return (
    <section className="min-h-full w-full min-w-0 px-3 py-4 sm:px-5 sm:py-6 md:px-8 md:py-7">
      <div className="mx-auto w-full min-w-0 max-w-3xl rounded-xl bg-white p-3 shadow-sm sm:rounded-2xl sm:p-5 md:p-8">
        <h2 className="text-lg font-semibold text-[#26332a] sm:text-xl">
          Add an offer
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Add a product, store, and discounted price.
        </p>

        {errorMessage && (
          <p
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
        {success && (
          <p
            className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
            role="status"
          >
            {success}
          </p>
        )}

        {isLoadingForm ? (
          <p className="mt-6 text-sm text-gray-500">Loading form data…</p>
        ) : (
          <form className="mt-6 space-y-6" onSubmit={submitOffer}>
            <fieldset
              disabled={isSubmitting || isBarcodeSearching}
              className="space-y-6"
            >
              <ProductFields
                categories={categories}
                isNewProduct={isNewProduct}
                onModeChange={changeProductMode}
                productSearch={productSearch}
                productDraft={productDraft}
                onProductDraftChange={(changes) => {
                  setProductDraft((draft) => ({ ...draft, ...changes }));
                  if (changes.name !== undefined) {
                    setTitle(changes.name);
                  }
                }}
                onSelectProduct={chooseProduct}
                onBarcodeProductFound={handleBarcodeProductFound}
                onBarcodeSearchStateChange={setIsBarcodeSearching}
              />
              <OfferFields
                stores={stores}
                storeId={selectedStoreId}
                onStoreIdChange={setStoreId}
                title={title}
                onTitleChange={setTitle}
                expiresAt={expiresAt}
                onExpiresAtChange={setExpiresAt}
                today={getToday()}
                maxExpiryDate={getDateAfterDays(30)}
                originalPrice={originalPrice}
                onOriginalPriceChange={setOriginalPrice}
                discountedPrice={discountedPrice}
                onDiscountedPriceChange={setDiscountedPrice}
                description={description}
                onDescriptionChange={setDescription}
                isSubmitting={isSubmitting}
              />
            </fieldset>
          </form>
        )}
      </div>
    </section>
  );
}
