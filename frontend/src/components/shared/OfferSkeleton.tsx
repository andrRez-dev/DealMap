type OfferSkeletonProps = {
    count?: number;
    compact?: boolean;
};

const pulse =
    "rounded-md bg-[#e5ebe2] motion-safe:animate-pulse";

function CompactSkeleton() {
    return (
        <div className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)_minmax(0,auto)] items-center gap-2 rounded-2xl border border-[#edf0eb] bg-white p-2.5 shadow-sm sm:grid-cols-[64px_minmax(0,1fr)_minmax(0,auto)] sm:gap-3 sm:p-4">
            <div
                className={`${pulse} h-12 w-12 rounded-xl sm:h-16 sm:w-16`}
            />

            <div className="flex min-w-0 flex-col gap-2">
                <div className={`${pulse} h-4 w-4/5`} />
                <div className={`${pulse} h-3 w-full`} />
                <div className={`${pulse} h-2.5 w-1/2`} />
                <div className={`${pulse} h-2.5 w-2/3`} />
            </div>

            <div className="flex flex-col items-end gap-2">
                <div className={`${pulse} h-5 w-12 sm:w-16`} />
                <div className={`${pulse} h-3 w-9 sm:w-12`} />
                <div className={`${pulse} h-2.5 w-14 sm:w-20`} />
            </div>
        </div>
    );
}

function FullSkeleton() {
    return (
        <div className="flex min-h-32 w-full min-w-0 flex-col justify-between gap-3 rounded-xl border border-[#e5ebe2] bg-white p-3 shadow-[0_4px_16px_#263c2a0a] sm:gap-5 sm:rounded-2xl sm:p-5">
            {/* Product and store */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div
                        className={`${pulse} h-9 w-9 shrink-0 rounded-xl sm:h-10 sm:w-10`}
                    />

                    <div className="flex w-full min-w-0 flex-col gap-2">
                        <div className={`${pulse} h-4 w-3/5 max-w-56`} />
                        <div className={`${pulse} h-3 w-2/5 max-w-40`} />
                    </div>
                </div>

                <div
                    className={`${pulse} h-9 w-9 shrink-0 rounded-xl`}
                />
            </div>

            {/* Price and countdown */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <div className={`${pulse} h-7 w-20`} />
                    <div className={`${pulse} h-4 w-12`} />
                    <div className={`${pulse} h-6 w-14 rounded-full`} />
                </div>

                <div className={`${pulse} h-3 w-24`} />
            </div>

            {/* Address and distance */}
            <div className="flex flex-col gap-2 border-t border-[#edf0eb] pt-3">
                <div className="flex items-center gap-2">
                    <div className={`${pulse} h-4 w-4 shrink-0`} />
                    <div className={`${pulse} h-3 w-3/4 max-w-64`} />
                </div>

                <div className={`${pulse} h-3 w-24`} />
            </div>

            {/* Voting buttons */}
            <div className="flex items-center gap-2">
                <div className={`${pulse} h-9 w-16 rounded-lg`} />
                <div className={`${pulse} h-9 w-16 rounded-lg`} />
            </div>
        </div>
    );
}

export default function OfferSkeleton({
    count = 3,
    compact = false,
}: OfferSkeletonProps) {
    return (
        <div
            role="status"
            aria-label="Loading offers"
            aria-busy="true"
            className="grid w-full min-w-0 grid-cols-1 gap-2 sm:gap-3"
        >
            <div className="sr-only">Loading offers...</div>

            {Array.from({ length: count }, (_, index) => (
                <div key={index} aria-hidden="true">
                    {compact ? <CompactSkeleton /> : <FullSkeleton />}
                </div>
            ))}
        </div>
    );
}