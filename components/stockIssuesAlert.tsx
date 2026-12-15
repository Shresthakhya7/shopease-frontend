"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useCart } from "@/context/cartContext";
import type { StockIssue } from "@/lib/stockIssues";

type Props = {
  issues: StockIssue[];
  onResolved: () => void;
};

export default function StockIssuesAlert({ issues, onResolved }: Props) {
  const { updateQuantity, removeFromCart } = useCart();
  const [fixing, setFixing] = useState(false);
  const [fixError, setFixError] = useState("");

  // Remove sold-out items, lower quantities to what's still available
  const fixCart = async () => {
    setFixing(true);
    setFixError("");

    try {
      for (const issue of issues) {
        if (issue.available <= 0) await removeFromCart(issue.productId);
        else await updateQuantity(issue.productId, issue.available);
      }
      onResolved();
    } catch (err) {
      setFixError(err instanceof Error ? err.message : "Couldn't update your cart.");
    } finally {
      setFixing(false);
    }
  };

  return (
    <div role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
      <div className="flex items-start gap-3">
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-600" />

        <div className="flex-1">
          <h3 className="font-semibold">Your order wasn&apos;t placed</h3>
          <p className="mt-1">
            Another customer just bought {issues.length > 1 ? "some of these items" : "this item"},
            so there isn&apos;t enough stock left. You haven&apos;t been charged.
          </p>

          {issues.length > 0 && (
            <ul className="mt-3 space-y-1">
              {issues.map((i) => (
                <li key={i.productId}>
                  <strong>{i.name}</strong>:{" "}
                  {i.available > 0
                    ? `you wanted ${i.requested}, only ${i.available} left`
                    : "sold out"}
                </li>
              ))}
            </ul>
          )}

          {fixError && <p className="mt-2 text-red-600">{fixError}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {issues.length > 0 && (
              <button
                type="button"
                onClick={fixCart}
                disabled={fixing}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {fixing && <Loader2 size={16} className="animate-spin" />}
                Update my cart
              </button>
            )}
            <Link href="/cart" className="font-medium underline">
              Review cart
            </Link>
            <Link href="/products" className="font-medium underline">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}