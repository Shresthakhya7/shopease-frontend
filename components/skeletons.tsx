import { ProductGridSkeleton, SkeletonBar } from "./productGridSkeleton";

  
  export function HomeSkeleton() {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <SkeletonBar className="mb-12 h-64 w-full rounded-3xl" />
        <SkeletonBar className="mb-8 h-10 w-1/3" />
        <ProductGridSkeleton />
      </main>
    );
  }