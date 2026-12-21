import { Suspense } from "react";
import type { Metadata } from "next";
import ProductsContent from "@/components/productsContent";

export const metadata: Metadata = {
  title: "Products | ShopEase",
  description: "Browse our full collection of products.",
};

export default function ProductsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductsContent />
      </Suspense>
    </main>
  );
}