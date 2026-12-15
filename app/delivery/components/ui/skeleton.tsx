export function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
  }
  
  export function JobGridSkeleton({ count = 2 }: { count?: number }) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="space-y-4 rounded-2xl border bg-white p-5">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-11 w-full" />
          </div>
        ))}
      </div>
    );
  }