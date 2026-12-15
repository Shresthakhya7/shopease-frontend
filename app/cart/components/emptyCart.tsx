import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

export default function EmptyCart() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
        <ShoppingBag size={36} className="text-gray-400" />
      </div>

      <h2 className="text-2xl font-bold text-gray-900">Your cart is empty</h2>

      <p className="mx-auto mt-2 max-w-md text-gray-500">
        Looks like you haven&apos;t added anything yet. Explore our products and find something
        you love.
      </p>

      <Link
        href="/products"
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
      >
        Start Shopping
        <ArrowRight size={18} />
      </Link>
    </div>
  );
}