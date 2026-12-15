export function SkeletonBar({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
  }
  
  export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
    return (
      <div
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        aria-busy="true"
        aria-label="Loading products"
      >
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border bg-white">
            <SkeletonBar className="h-56 w-full rounded-none" />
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