import { useState } from "react";
import { Camera } from "lucide-react";
import { getRequestHeaders, readResponse } from "../../../shared/api";
import { fieldClassName, labelClassName } from "../formStyles";
import BarcodeScanner from "./BarcodeScanner";

export type BarcodeSearchResult = {
  found: boolean;
  id?: string | number | null;
  name_en?: string | null;
  name_lt?: string | null;
  category_id?: string | number | null;
};

type Props = {
  value: string;
  onChange: (barcode: string) => void;
  onProductFound: (result: BarcodeSearchResult, barcode: string) => void;
  onSearchingChange: (isSearching: boolean) => void;
};

export default function ProductBarcodeField({
  value,
  onChange,
  onProductFound,
  onSearchingChange,
}: Props) {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function searchBarcode(barcode: string): Promise<void> {
    onChange(barcode);
    setError("");
    setMessage("");
    setIsSearching(true);
    onSearchingChange(true);

    try {
      const api = import.meta.env.VITE_API_URL;
      if (!api) {
        throw new Error("The API URL is not configured.");
      }

      const response = await fetch(
        `${api}/api/product/search-barcode?br=${encodeURIComponent(barcode)}`,
        { headers: getRequestHeaders() },
      );

      if (response.status === 404) {
        setMessage(
          "No product was found. The barcode is saved; fill in the remaining product details.",
        );
        return;
      }

      const result = await readResponse<BarcodeSearchResult>(
        response,
        "Unable to search barcode",
      );
      if (!result.found) {
        setMessage(
          "No product was found. The barcode is saved; fill in the remaining product details.",
        );
        return;
      }

      if (!(result.name_lt?.trim() || result.name_en?.trim())) {
        throw new Error(
          "The barcode search returned a product without a name.",
        );
      }

      onProductFound(result, barcode);
      if (result.id == null) {
        setMessage(
          "Product details were filled in. Check the category and unit before continuing.",
        );
      }
    } catch (searchError: unknown) {
      setError(
        searchError instanceof Error
          ? searchError.message
          : "Unable to search barcode.",
      );
    } finally {
      setIsSearching(false);
      onSearchingChange(false);
    }
  }

  return (
    <div>
      <label className={labelClassName} htmlFor="product-barcode">
        Barcode
      </label>
      <div className="mt-1 flex min-w-0 gap-2">
        <input
          id="product-barcode"
          className={fieldClassName}
          maxLength={13}
          inputMode="numeric"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setError("");
            setMessage("");
          }}
        />
        <button
          type="button"
          onClick={() => setIsScannerOpen(true)}
          disabled={isSearching}
          className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-green-700 px-3 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
        >
          <Camera size={18} aria-hidden="true" />
          <span>Scan</span>
        </button>
      </div>
      {isSearching && (
        <p className="mt-2 text-sm text-gray-500" role="status">
          Searching for product…
        </p>
      )}
      {error && (
        <p className="mt-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="mt-2 text-sm text-gray-600" role="status">
          {message}
        </p>
      )}
      {isScannerOpen && (
        <BarcodeScanner
          onClose={() => setIsScannerOpen(false)}
          onDetected={(barcode) => {
            setIsScannerOpen(false);
            void searchBarcode(barcode);
          }}
        />
      )}
    </div>
  );
}
