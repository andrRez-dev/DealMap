import { useState } from "react";
import {
    Search,
    MapPin,
    Check,
    X,
    ChevronDown,
} from "lucide-react";
import type { Store } from "../../../shared/types";
import { fieldClassName, labelClassName } from "../formStyles";

type Props = {
    stores: Store[];
    storeId: string;
    onStoreIdChange: (value: string) => void;
};

function normalize(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

export default function StoreSearchField({
    stores,
    storeId,
    onStoreIdChange,
}: Props) {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const selectedStore = stores.find(
        (store) => store.id === storeId,
    );

    const searchTerms = normalize(query)
        .split(/\s+/)
        .filter(Boolean);

    const filteredStores = stores.filter((store) => {
        const searchableText = normalize(
            [
                store.name,
                store.brand,
                store.address,
                store.city,
            ]
                .filter(Boolean)
                .join(" "),
        );

        return searchTerms.every((term) =>
            searchableText.includes(term),
        );
    });

    function selectStore(store: Store) {
        onStoreIdChange(store.id);
        setQuery("");
        setIsOpen(false);
    }

    return (
        <div
            className="relative min-w-0"
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    setIsOpen(false);
                    setQuery("");
                }
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    setIsOpen(false);
                    setQuery("");
                }
            }}
        >
            <label
                htmlFor="store-search"
                className={labelClassName}
            >
                Store *
            </label>

            <div className="relative">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-gray-400"
                />

                <input
                    id="store-search"
                    type="text"
                    autoComplete="off"
                    placeholder="Search by store name or address..."
                    className={`${fieldClassName} pl-10 pr-10`}
                    value={
                        selectedStore && !isOpen
                            ? selectedStore.name
                            : query
                    }
                    onFocus={() => setIsOpen(true)}
                    onClick={() => setIsOpen(true)}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        onStoreIdChange("");
                        setIsOpen(true);
                    }}
                    required={!storeId}
                    onKeyDown={(event) => {
                        if (event.key === "Enter" && isOpen) {
                            event.preventDefault();

                            if (filteredStores.length === 1) {
                                selectStore(filteredStores[0]);
                            }
                        }
                    }}
                />

                <button
                    type="button"
                    aria-label={
                        selectedStore ? "Clear store" : "Toggle stores"
                    }
                    onClick={() => {
                        if (selectedStore) {
                            onStoreIdChange("");
                            setQuery("");
                        }

                        setIsOpen(selectedStore ? true : !isOpen);
                    }}
                    className="absolute right-2 top-1/2 mt-0.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-green-50 hover:text-green-700"
                >
                    {selectedStore ? (
                        <X className="h-4 w-4" />
                    ) : (
                        <ChevronDown className="h-4 w-4" />
                    )}
                </button>
            </div>

            {isOpen && (
                <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-[#e5ebe2] bg-white shadow-lg">
                    <div className="border-b border-gray-100 px-3 py-2 text-xs text-gray-500">
                        {filteredStores.length} stores found
                    </div>

                    <div className="max-h-64 overflow-y-auto overscroll-contain p-1.5">
                        {filteredStores.length === 0 ? (
                            <div className="px-3 py-6 text-center text-sm text-gray-500">
                                No stores found.
                            </div>
                        ) : (
                            filteredStores.map((store) => (
                                <button
                                    key={store.id}
                                    type="button"
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => selectStore(store)}
                                    className={`flex w-full min-w-0 items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${store.id === storeId
                                            ? "bg-green-50"
                                            : "hover:bg-[#f4f7f3]"
                                        }`}
                                >
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-green-50 text-green-700">
                                        <MapPin className="h-4 w-4" />
                                    </span>

                                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                        <span className="wrap-break-word text-sm font-semibold text-[#26332a]">
                                            {store.name}
                                        </span>

                                        <span className="wrap-break-word text-xs text-gray-500">
                                            {[store.address, store.city]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </span>
                                    </span>

                                    {store.id === storeId && (
                                        <Check className="h-4 w-4 shrink-0 text-green-700" />
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}

            {selectedStore && !isOpen && (
                <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-green-700">
                    <Check className="h-4 w-4 shrink-0" />

                    <span>
                        {[selectedStore.address, selectedStore.city]
                            .filter(Boolean)
                            .join(", ") || "Store selected"}
                    </span>
                </div>
            )}

            {stores.length === 0 && (
                <span className="mt-1 block text-xs text-gray-500">
                    No active stores are available.
                </span>
            )}
        </div>
    );
}