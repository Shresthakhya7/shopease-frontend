"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { useAuth } from "@/context/authContext";
import { useProducts } from "@/hooks/useProducts";
import { useAddToCart } from "@/hooks/useAddToCart";

import ErrorState from "./errorState";
import ProductGrid from "./productGrid";
import { ProductGridSkeleton } from "./productGridSkeleton";
import ProductToolbar, { type SortKey } from "./productToolbar";
import Toast from "./toast";

type Props = {
  title?: string;
  subtitle?: string;
  headingLevel?: "h1" | "h2";
  /** Defaults to true for everyone except admins */
  canAddToCart?: boolean;
  className?: string;
};

export default function ProductCatalog({
  title = "Our Products",
  subtitle = "Explore our latest collection",
  headingLevel = "h2",
  canAddToCart,
  className = "",
}: Props) {
  const { user } = useAuth();
  const { products, loading, error, retry } = useProducts();
  const { add, addingId, addedId, quantities, error: addError, clearError } = useAddToCart();

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const Heading = headingLevel;
  const canAdd = canAddToCart ?? user?.role !== "ADMIN";

  // Keeps typing responsive on large catalogs
  const deferredQuery = useDeferredValue(query);

  const visible = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();

    const list = products.filter(
      (p) => (!q || p.name.toLowerCase().includes(q)) && (!inStockOnly || p.stock > 0)
    );

    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => Number(a.price) - Number(b.price));
      case "price-desc":
        return list.sort((a, b) => Number(b.price) - Number(a.price));
      case "name":
        return list.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list;
    }
  }, [products, deferredQuery, sort, inStockOnly]);

  const hasFilters = query !== "" || inStockOnly;

  const clearFilters = () => {
    setQuery("");
    setInStockOnly(false);
  };

  return (
    <section id="products" className={`scroll-mt-24 ${className}`}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <Heading className="text-3xl font-bold text-gray-900">{title}</Heading>
          <p className="mt-1 text-gray-500">{subtitle}</p>
        </div>

        {!loading && !error && (
          <span className="text-sm text-gray-500">
            {visible.length} {visible.length === 1 ? "product" : "products"}
          </span>
        )}
      </div>

      <ProductToolbar
        query={query}
        onQueryChange={setQuery}
        sort={sort}
        onSortChange={setSort}
        inStockOnly={inStockOnly}
        onInStockChange={setInStockOnly}
      />

      {loading ? (
        <ProductGridSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : products.length === 0 ? (
        <p className="py-16 text-center text-gray-500">No products available.</p>
      ) : visible.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-gray-600">No products match your search.</p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-sm font-semibold text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ProductGrid
          products={visible}
          canAddToCart={canAdd}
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