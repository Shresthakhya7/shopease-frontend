"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { useCart } from "@/context/cartContext";
import type { Product } from "@/lib/productApi";

export function useAddToCart() {
  const { user } = useAuth();
  const { addToCart, cart } = useCart();
  const router = useRouter();

  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // productId -> quantity currently in the cart
  const quantities = useMemo(
    () => new Map<string, number>(cart.map((i) => [i.id, i.quantity] as [string, number])),
    [cart]
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const clearError = useCallback(() => setError(""), []);

  const add = useCallback(
    async (product: Product) => {
      if (!user) {
        router.push("/login");
        return;
      }

      // Safety net: never send a request the server will reject
      if ((quantities.get(product.id) ?? 0) >= product.stock) {
        setError("You already have the maximum available quantity in your cart.");
        return;
      }

      setAddingId(product.id);
      setError("");

      try {
        await addToCart(
          {
            id: product.id,
            name: product.name,
            price: Number(product.price),
            stock: product.stock,
            image: product.image,
            description: product.description,
          },
          1
        );

        setAddedId(product.id);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setAddedId(null), 1500);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add product");
      } finally {
        setAddingId(null);
      }
    },
    [user, router, addToCart, quantities]
  );

  return { add, addingId, addedId, quantities, error, clearError };
}