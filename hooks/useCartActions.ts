"use client";

import { useCallback, useState } from "react";
import { useCart } from "@/context/cartContext";
import type { CartItem } from "@/lib/utils";

export function useCartActions() {
  const { updateQuantity, removeFromCart } = useCart();

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);

  // One runner handles pending state + errors for every cart action
  const run = useCallback(
    async (id: string, task: () => Promise<unknown>, fallback: string) => {
      setPendingId(id);
      setError("");

      try {
        await task();
      } catch (err) {
        setError(err instanceof Error ? err.message : fallback);
      } finally {
        setPendingId(null);
      }
    },
    []
  );

  const changeQuantity = useCallback(
    (item: CartItem, quantity: number) => {
      // Clamp to [1, stock] so the API never receives an invalid value
      const next = Math.min(Math.max(quantity, 1), item.stock);
      if (next === item.quantity) return;

      return run(item.id, () => updateQuantity(item.id, next), "Unable to update quantity");
    },
    [run, updateQuantity]
  );

  const remove = useCallback(
    (item: CartItem) =>
      run(item.id, () => removeFromCart(item.id), "Unable to remove product"),
    [run, removeFromCart]
  );

  return { pendingId, error, clearError, changeQuantity, remove };
}