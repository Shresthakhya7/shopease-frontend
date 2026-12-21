"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/authContext";
import { useProducts } from "@/hooks/useProducts";
import { useAddToCart } from "@/hooks/useAddToCart";
import type { Product } from "@/lib/productApi";
import ErrorState from "./errorState";
import ProductGrid from "./productGrid";
import { ProductGridSkeleton } from "./productGridSkeleton";
import Toast from "./toast";
import { HOME_LIMIT, LOW_STOCK } from "./productUtils";

// 5 columns on wide screens so 10 products make two full rows
const COLUMNS = "lg:grid-cols-4";

type Props = { initialProducts: Product[]; initialError?: string };

export default function LowStockProducts({ initialProducts, initialError = "" }: Props) {
  const { user } = useAuth();
  const { products, loading, error, retry } = useProducts(initialProducts, initialError);
  const { add, addingId, addedId, quantities, error: addError, clearError } = useAddToCart();

  const lowStock = useMemo(
    () =>
      products
        .filter((p) => p.stock > 0 && p.stock <= LOW_STOCK)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, HOME_LIMIT),
    [products]
  );

  return (
    <section id="products" className="scroll-mt-24 pt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Almost sold out</h2>
          <p className="mt-1 text-gray-500">Get these before they&apos;re gone</p>
        </div>
        <Link href="/products" className="text-sm font-semibold text-blue-600 hover:underline">
          View all products
        </Link>
      </div>

      {loading ? (
        <ProductGridSkeleton count={HOME_LIMIT} className={COLUMNS} />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : lowStock.length === 0 ? (
        <p className="rounded-2xl border border-dashed py-12 text-center text-gray-500">
          Nothing is running low right now.{" "}
          <Link href="/products" className="font-semibold text-blue-600 hover:underline">
            Browse all products
          </Link>
        </p>
      ) : (
        <ProductGrid
          className={COLUMNS}
          products={lowStock}
          canAddToCart={user?.role !== "ADMIN"}
          addingId={addingId}
          addedId={addedId}
          quantities={quantities}
          onAdd={add}
        />
      )}

      {addError && <Toast message={addError} onClose={clearError} />}
    </section>
  );
}
