"use client";

import { useCallback, useEffect, useState } from "react";
import { getProducts, type Product } from "@/lib/productApi";

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    getProducts()
      .then((data) => !cancelled && setProducts(data))
      .catch(
        (err) =>
          !cancelled &&
          setError(err instanceof Error ? err.message : "Failed to load products")
      )
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true; // ignore results after unmount / retry
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { products, loading, error, retry };
}