import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRequestHeaders, readResponse } from "../shared/api/api";
import { fetchCategories, fetchStores } from "../shared/api/fetchData";
import OfferFields from "./addOfferParts/components/OfferFields";
import ProductFields from "./addOfferParts/components/ProductFields";
import type { BarcodeSearchResult } from "./addOfferParts/components/ProductBarcodeField";
import useProductSearch from "./addOfferParts/useProductSearch";
import type { ProductDraft, Product } from "./addOfferParts/types";

type CreateOfferResponse = {
  message?: string;
  offer: {
    id: string;
    product_id: string;
    upload_product_photo_token: string | null;
  };
};

type CreateOfferResult = {
  response: CreateOfferResponse;
  photoUploadError: string | null;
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

  useEffect(() => {
    if (formDataError) {
      toast.error(formDataError.message, {
        id: "add-offer-form-error",
      });
    }
  }, [formDataError]);

  const [isNewProduct, setIsNewProduct] = useState(false);
  const productSearch = useProductSearch(import.meta.env.VITE_API_URL);

  const [storeId, setStoreId] = useState(preferredStoreId ?? "");
  const selectedStoreId = stores.some((store) => store.id === storeId)
    ? storeId
    : "";
  const [productDraft, setProductDraft] =
    useState<ProductDraft>(emptyProductDraft);
  const [productPhoto, setProductPhoto] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const createOfferMutation = useMutation({
    mutationFn: async (input: {
      body: CreateOfferInput;
      productPhoto: File | null;
    }): Promise<CreateOfferResult> => {
      const api = import.meta.env.VITE_API_URL;

      if (!api) {
        throw new Error("The API URL is not configured.");
      }

      const response = await fetch(`${api}/api/offers/create`, {
        method: "POST",
        headers: getRequestHeaders(),
        body: JSON.stringify(input.body),
      });

      const createdOffer = await readResponse<CreateOfferResponse>(
        response,
        "Unable to create offer",
      );

      if (!input.productPhoto) {
        return { response: createdOffer, photoUploadError: null };
      }

      const uploadToken = createdOffer.offer.upload_product_photo_token;
      if (!uploadToken) {
        return {
          response: createdOffer,
          photoUploadError: "The server did not return a photo upload token.",
        };
      }

      const formData = new FormData();
      formData.append("product_id", createdOffer.offer.product_id);
      formData.append("offer_id", createdOffer.offer.id);
      formData.append("upload_product_photo_token", uploadToken);
      formData.append("image", input.productPhoto);

      try {
        const headers = new Headers(getRequestHeaders());
        headers.delete("Content-Type");
        const photoResponse = await fetch(`${api}/api/offers/uploadPhoto`, {
          method: "POST",
          headers,
          body: formData,
        });
        await readResponse<{ status: string }>(
          photoResponse,
          "Unable to upload product photo",
        );
        return { response: createdOffer, photoUploadError: null };
      } catch (uploadError) {
        return {
          response: createdOffer,
          photoUploadError:
            uploadError instanceof Error
              ? uploadError.message
              : "Unable to upload product photo.",
        };
      }
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["offers"] });

      if (result.photoUploadError) {
        toast.error(
          `Offer created, but the product photo could not be uploaded: ${result.photoUploadError}`,
        );
      } else {
        toast.success(result.response.message || "Offer added successfully.");
      }
      setStoreId("");
      productSearch.reset();
      setProductPhoto(null);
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
      toast.error(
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
      setProductPhoto(null);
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
    setProductPhoto(null);
    productSearch.reset();
    setProductDraft((draft) => ({
      ...emptyProductDraft(),
      unit: draft.unit,
    }));
  }

  function submitOffer(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (!isNewProduct && !productSearch.selectedProduct) {
      toast.error("Select an existing product or add a new one.");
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
      toast.error(
        "Enter both prices as positive numbers with no more than two decimal places.",
      );
      return;
    }

    if (discounted >= original) {
      toast.error(
        "The discounted price must be lower than the original price.",
      );
      return;
    }

    if (isNewProduct && productDraft.name.trim().length < 3) {
      toast.error("Product names must contain at least 3 characters.");
      return;
    }

    if (isNewProduct && !productDraft.category_id) {
      toast.error("Select a product category.");
      return;
    }

    if (isNewProduct && productPhoto && productPhoto.size > 5 * 1024 * 1024) {
      toast.error("Product photos must be 5 MB or smaller.");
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

    createOfferMutation.mutate({
      body,
      productPhoto: isNewProduct ? productPhoto : null,
    });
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
                productPhoto={productPhoto}
                onProductDraftChange={(changes) => {
                  setProductDraft((draft) => ({ ...draft, ...changes }));
                  if (changes.name !== undefined) {
                    setTitle(changes.name);
                  }
                }}
                onProductPhotoChange={setProductPhoto}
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
