
"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { useAuth } from "@/context/authContext";
import { useProducts } from "@/hooks/useProducts";
import { useAddToCart } from "@/hooks/useAddToCart";
import type { Product } from "@/lib/productApi";

import ErrorState from "./errorState";
import ProductGrid from "./productGrid";
import { ProductGridSkeleton } from "./productGridSkeleton";
import ProductToolbar, { type SortKey } from "./productToolbar";
import Toast from "./toast";
import Pagination from "./pagination";
import { PAGE_SIZE, getCategory } from "./productUtils";

type Props = {
  initialProducts: Product[];
  initialError?: string;
  title?: string;
  subtitle?: string;
  headingLevel?: "h1" | "h2";
  canAddToCart?: boolean;
  className?: string;
};

export default function ProductCatalog({
  initialProducts,
  initialError = "",
  title = "Our Products",
  subtitle = "Explore our latest collection",
  headingLevel = "h2",
  canAddToCart,
  className = "",
}: Props) {
  const { user } = useAuth();

  const {
    products,
    loading,
    error,
    retry,
  } = useProducts(initialProducts, initialError);

  const {
    add,
    addingId,
    addedId,
    quantities,
    error: addError,
    clearError,
  } = useAddToCart();

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => [...new Set(products.map(getCategory).filter(Boolean))].sort(),
    [products]
  );

  // any filter change returns to the first page
  const fromFirstPage =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  const Heading = headingLevel;
  const canAdd = canAddToCart ?? user?.role !== "ADMIN";

  const deferredQuery = useDeferredValue(query);

  const visible = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();

    const list = products.filter(
      (p) =>
        (!q || p.name.toLowerCase().includes(q)) &&
        (!inStockOnly || p.stock > 0) &&
        (!category || getCategory(p) === category)
    );

    switch (sort) {
      case "price-asc":
        return list.sort(
          (a, b) => Number(a.price) - Number(b.price)
        );

      case "price-desc":
        return list.sort(
          (a, b) => Number(b.price) - Number(a.price)
        );

      case "name":
        return list.sort(
          (a, b) => a.name.localeCompare(b.name)
        );

      default:
        return list;
    }
  }, [products, deferredQuery, sort, inStockOnly, category]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const changePage = (next: number) => {
    setPage(next);
    document.getElementById("products")?.scrollIntoView();
  };

  const hasFilters = query !== "" || inStockOnly || category !== "";

  const clearFilters = () => {
    setQuery("");
    setInStockOnly(false);
    setCategory("");
    setPage(1);
  };

  return (
    <section id="products" className={`scroll-mt-24 ${className}`}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <Heading className="text-3xl font-bold text-gray-900">
            {title}
          </Heading>

          <p className="mt-1 text-gray-500">{subtitle}</p>
        </div>

        {!loading && !error && (
          <span className="text-sm text-gray-500">
            {visible.length}{" "}
            {visible.length === 1 ? "product" : "products"}
          </span>
        )}
      </div>

      <ProductToolbar
        categories={categories}
        category={category}
        onCategoryChange={fromFirstPage(setCategory)}
        query={query}
        onQueryChange={fromFirstPage(setQuery)}
        sort={sort}
        onSortChange={fromFirstPage(setSort)}
        inStockOnly={inStockOnly}
        onInStockChange={fromFirstPage(setInStockOnly)}
      />

      {loading ? (
        <ProductGridSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : products.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No products available.
        </p>
      ) : visible.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-gray-600">
            No products match your search.
          </p>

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
        <>
        <ProductGrid
          products={pageItems}
          canAddToCart={canAdd}
          addingId={addingId}
          addedId={addedId}
          quantities={quantities}
          onAdd={add}
        />
        <Pagination page={currentPage} totalPages={totalPages} onChange={changePage} />
        </>
      )}

      {addError && (
        <Toast message={addError} onClose={clearError} />
      )}
    </section>
  );
}
