"use client";

import Hero from "@/components/hero";
import LowStockProducts from "@/components/lowStockProducts";
import type { Product } from "@/lib/productApi";

type Props = {
  initialProducts: Product[];
  initialError?: string;
};

export default function CustomerHome({
  initialProducts,
  initialError,
}: Props) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <Hero />
      <LowStockProducts
        initialProducts={initialProducts}
        initialError={initialError}
      />
    </main>
  );
}