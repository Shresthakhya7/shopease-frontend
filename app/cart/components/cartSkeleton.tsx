function Bar({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
  }
  
  export default function CartSkeleton() {
    return (
      <div
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3"
        aria-busy="true"
        aria-label="Loading your cart"
      >
        <div className="space-y-4 lg:col-span-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-4 rounded-2xl border bg-white p-5">
              <Bar className="h-24 w-24 shrink-0 rounded-xl sm:h-32 sm:w-32" />
              <div className="flex-1 space-y-3">
                <Bar className="h-5 w-2/3" />
                <Bar className="h-4 w-1/3" />
                <Bar className="h-10 w-32" />
              </div>
            </div>
          ))}
        </div>
  
        <div className="space-y-4 rounded-2xl border bg-white p-6">
          <Bar className="h-6 w-1/2" />
          <Bar className="h-4 w-full" />
          <Bar className="h-4 w-full" />
          <Bar className="h-12 w-full" />
        </div>
      </div>
    );
  }