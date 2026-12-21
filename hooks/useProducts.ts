"use client";

import { useCallback, useState } from "react";
import { getProducts, type Product } from "@/lib/productApi";

export function useProducts(
  initialProducts: Product[] = [],
  initialError = ""
) {
  const [products, setProducts] = useState<Product[]>(
    Array.isArray(initialProducts) ? initialProducts : []
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const retry = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load products"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  return { products, loading, error, retry };
}