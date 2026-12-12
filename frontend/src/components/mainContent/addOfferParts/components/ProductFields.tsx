import { useEffect, useRef } from "react";
import type { ProductDraft, Product } from "../types";
import { type Category } from "../../../shared/types";
import type useProductSearch from "../useProductSearch";
import { fieldClassName, labelClassName } from "../formStyles";
import ProductBarcodeField, {
  type BarcodeSearchResult,
} from "./ProductBarcodeField";

type Props = {
  categories: Category[];
  isNewProduct: boolean;
  onModeChange: (isNewProduct: boolean) => void;
  productDraft: ProductDraft;
  productPhoto: File | null;
  onProductDraftChange: (changes: Partial<ProductDraft>) => void;
  onProductPhotoChange: (photo: File | null) => void;
  productSearch: ReturnType<typeof useProductSearch>;
  onSelectProduct: (product: Product) => void;
  onBarcodeProductFound: (result: BarcodeSearchResult, barcode: string) => void;
  onBarcodeSearchStateChange: (isSearching: boolean) => void;
};

export default function ProductFields({
  categories,
  isNewProduct,
  onModeChange,
  productDraft,
  productPhoto,
  onProductDraftChange,
  onProductPhotoChange,
  productSearch,
  onSelectProduct,
  onBarcodeProductFound,
  onBarcodeSearchStateChange,
}: Props) {
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!productPhoto && photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  }, [productPhoto]);

  return (
    <>
      <div>
        <p className={labelClassName}>Product</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={!isNewProduct}
            onClick={() => onModeChange(false)}
            className={`min-h-11 min-w-0 rounded-lg px-2 py-2 text-sm font-medium sm:px-4 ${
              !isNewProduct
                ? "bg-green-700 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Find existing
          </button>
          <button
            type="button"
            aria-pressed={isNewProduct}
            onClick={() => onModeChange(true)}
            className={`min-h-11 min-w-0 rounded-lg px-2 py-2 text-sm font-medium sm:px-4 ${
              isNewProduct
                ? "bg-green-700 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Create product
          </button>
        </div>
      </div>

      {isNewProduct ? (
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          <label className={labelClassName}>
            Product name *
            <input
              className={fieldClassName}
              required
              minLength={3}
              maxLength={40}
              value={productDraft.name}
              onChange={(event) =>
                onProductDraftChange({ name: event.target.value })
              }
            />
          </label>
          <label className={labelClassName}>
            Category *
            <select
              className={fieldClassName}
              required
              value={productDraft.category_id}
              onChange={(event) =>
                onProductDraftChange({ category_id: event.target.value })
              }
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {categories.length === 0 && (
              <span className="mt-1 block text-xs font-normal text-red-700">
                No categories are available.
              </span>
            )}
          </label>
          <ProductBarcodeField
            value={productDraft.barcode}
            onChange={(barcode) => onProductDraftChange({ barcode })}
            onProductFound={onBarcodeProductFound}
            onSearchingChange={onBarcodeSearchStateChange}
          />
          <div className={labelClassName}>
            <label htmlFor="product-photo">Product photo</label>
            <input
              ref={photoInputRef}
              id="product-photo"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) =>
                onProductPhotoChange(event.target.files?.[0] ?? null)
              }
            />
            <label
              htmlFor="product-photo"
              className={`${fieldClassName} flex cursor-pointer items-center justify-start text-center`}
            >
              Choose File
            </label>
            <span className="mt-1 block text-xs font-normal text-gray-500">
              Images only, up to 5 MB.
            </span>
            {productPhoto && (
              <span className="mt-1 block text-xs font-normal text-gray-700">
                Selected: {productPhoto.name}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div>
          <label className={labelClassName} htmlFor="product-search">
            Search products *
          </label>
          <input
            id="product-search"
            className={fieldClassName}
            autoComplete="off"
            minLength={2}
            placeholder="Enter at least 2 characters"
            required={!productSearch.selectedProduct}
            value={productSearch.query}
            onChange={(event) => {
              productSearch.changeQuery(event.target.value);
              onProductDraftChange({ name: "" });
            }}
          />
          {productSearch.isSearching && (
            <p className="mt-2 text-sm text-gray-500">Searching products…</p>
          )}
          {productSearch.products.length > 0 && (
            <ul
              className="mt-2 max-h-52 overflow-y-auto rounded-lg border border-gray-200"
              aria-label="Product search results"
            >
              {productSearch.products.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="min-h-11 w-full min-w-0 wrap-anywhere px-3 py-2.5 text-left text-sm hover:bg-green-50"
                  >
                    {product.name}
                    {product.name_lt && (
                      <span className="ml-2 text-gray-500">
                        {product.name_lt}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!productSearch.isSearching &&
            !productSearch.error &&
            productSearch.query.trim().length >= 2 &&
            !productSearch.selectedProduct &&
            productSearch.products.length === 0 && (
              <p className="mt-2 text-sm text-gray-500">
                No products found. You can add a new product.
              </p>
            )}
          {productSearch.selectedProduct && (
            <p className="mt-2 text-sm text-green-800" role="status">
              Selected product: {productSearch.selectedProduct.name}
              {productSearch.selectedProduct.unit &&
                ` (${productSearch.selectedProduct.unit})`}
            </p>
          )}
        </div>
      )}

      {isNewProduct && (
        <fieldset className="min-w-0">
          <legend className={labelClassName}>Unit *</legend>
          <div
            className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3"
            role="group"
            aria-label="Unit"
          >
            {[
              ["kg", "Kilogram"],
              ["l", "Liter"],
              ["vnt", "Piece"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={productDraft.unit === value}
                onClick={() => onProductDraftChange({ unit: value })}
                className={`min-h-11 min-w-0 rounded-lg border px-2 py-2 text-sm font-medium transition-colors sm:px-4 ${
                  productDraft.unit === value
                    ? "border-green-700 bg-green-700 text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {label} ({value})
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}
