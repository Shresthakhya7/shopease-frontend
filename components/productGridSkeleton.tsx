export function SkeletonBar({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
  }
  
  export const PRODUCT_GRID = "grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3";

  export function ProductGridSkeleton({
    count = 8,
    className = "lg:grid-cols-4",
  }: { count?: number; className?: string }) {
    return (
      <div
        className={`${PRODUCT_GRID} ${className}`}
        aria-busy="true"
        aria-label="Loading products"
      >
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border bg-white">
            <SkeletonBar className="h-40 w-full sm:h-56 rounded-none" />
            <div className="space-y-3 p-5">
              <SkeletonBar className="h-5 w-3/4" />
              <SkeletonBar className="h-4 w-full" />
              <SkeletonBar className="h-6 w-1/3" />
              <SkeletonBar className="h-10 w-full rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }