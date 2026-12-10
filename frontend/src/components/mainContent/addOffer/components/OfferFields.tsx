import type { Store } from "../../../shared/types";
import { fieldClassName, labelClassName } from "../formStyles";
import StoreSearchField from "./StoreSearchField";

type Props = {
  stores: Store[];
  storeId: string;
  onStoreIdChange: (value: string) => void;
  title: string;
  onTitleChange: (value: string) => void;
  expiresAt: string;
  onExpiresAtChange: (value: string) => void;
  today: string;
  maxExpiryDate: string;
  originalPrice: string;
  onOriginalPriceChange: (value: string) => void;
  discountedPrice: string;
  onDiscountedPriceChange: (value: string) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  isSubmitting: boolean;
};

export default function OfferFields({
  stores,
  storeId,
  onStoreIdChange,
  title,
  onTitleChange,
  expiresAt,
  onExpiresAtChange,
  today,
  maxExpiryDate,
  originalPrice,
  onOriginalPriceChange,
  discountedPrice,
  onDiscountedPriceChange,
  description,
  onDescriptionChange,
  isSubmitting,
}: Props) {
  return (
    <>
      <StoreSearchField
        stores={stores}
        storeId={storeId}
        onStoreIdChange={onStoreIdChange}
      />

      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <label className={labelClassName}>
          Offer title *
          <input
            className={fieldClassName}
            required
            maxLength={200}
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
          />
        </label>
        <label className={labelClassName}>
          Expires on
          <input
            className={fieldClassName}
            type="date"
            min={today}
            max={maxExpiryDate}
            value={expiresAt}
            onChange={(event) => onExpiresAtChange(event.target.value)}
          />
        </label>
        <label className={labelClassName}>
          Original price *
          <input
            className={fieldClassName}
            type="number"
            required
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={originalPrice}
            onChange={(event) => onOriginalPriceChange(event.target.value)}
          />
        </label>
        <label className={labelClassName}>
          Discounted price *
          <input
            className={fieldClassName}
            type="number"
            required
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={discountedPrice}
            onChange={(event) => onDiscountedPriceChange(event.target.value)}
          />
        </label>
      </div>

      <label className={labelClassName}>
        Offer description
        <input
          className={fieldClassName}
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
        />
      </label>

      <button
        type="submit"
        disabled={isSubmitting || !stores.length || !storeId}
        className="min-h-12 w-full rounded-lg bg-green-700 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Adding offer…" : "Add offer"}
      </button>
    </>
  );
}
