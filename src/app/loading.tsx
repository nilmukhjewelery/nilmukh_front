export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-16">
      {/* Hero Skeleton */}
      <div className="w-full animate-pulse bg-[#EFE9DF]/70 aspect-[16/9] sm:aspect-[21/9]" />

      {/* Section Header Skeleton */}
      <div className="mx-auto max-w-[1140px] px-3 pt-8 sm:px-4 lg:px-6">
        <div className="mb-5 flex flex-col items-center gap-2">
          <div className="h-2.5 w-24 animate-pulse rounded-full bg-[#E5DDD0]" />
          <div className="h-6 w-52 animate-pulse rounded-md bg-[#E5DDD0]" />
          <div className="h-3 w-72 animate-pulse rounded-full bg-[#EFE9DF]" />
        </div>

        {/* Product Grid Skeleton */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-2 sm:gap-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden border border-[#EFE9DF] bg-white"
            >
              <div className="aspect-[4/5] w-full animate-pulse bg-[#F4EFE6]" />
              <div className="space-y-2 p-3">
                <div className="h-3 w-3/4 animate-pulse rounded bg-[#EFE9DF]" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-[#E5DDD0]" />
                <div className="h-8 w-full animate-pulse rounded-full bg-[#F4EFE6]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
