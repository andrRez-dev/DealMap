import { ArrowDownUp, ChevronDown } from "lucide-react";

export type SortOption =
    | "newest"
    | "nearest"
    | "discount"
    | "price-low"
    | "price-high";

type SortSelectProps = {
    sortBy: SortOption;
    setSortBy: (value: SortOption) => void;
    canSortByDistance: boolean;
};

export default function SortSelect({
    sortBy,
    setSortBy,
    canSortByDistance,
}: SortSelectProps) {
    return (
        <div className="w-full min-w-0 rounded-2xl border border-[#e5ebe2] bg-white p-2 shadow-[0_4px_16px_#263c2a0a] lg:w-64 xl:w-70">
            <label
                htmlFor="offer-sort"
                className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#68766c]"
            >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#edf4eb] text-green-800">
                    <ArrowDownUp className="h-4 w-4" />
                </span>

                Sort offers by
            </label>

            <div className="relative">
                <select
                    id="offer-sort"
                    value={sortBy}
                    onChange={(event) =>
                        setSortBy(event.target.value as SortOption)
                    }
                    className="w-full truncate appearance-none rounded-xl border border-[#dfe7dc] bg-[#fbfcfa] py-2.5 pl-3 pr-10 text-base font-medium text-[#26332a] outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-700/15 sm:text-sm"
                >
                    <option value="newest">Newest first</option>

                    <option
                        value="nearest"
                        disabled={!canSortByDistance}
                    >
                        Nearest first
                    </option>

                    <option value="discount">
                        Highest discount
                    </option>

                    <option value="price-low">
                        Price: Low to High
                    </option>

                    <option value="price-high">
                        Price: High to Low
                    </option>
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a857e]" />
            </div>
        </div>
    );
}