import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type Props = { totalItems: number; total: number; blocked: boolean; };

export default function OrderSummary({ totalItems, total, blocked }: Props) {
    return (
        <aside className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>

            <dl className="mt-6 space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                    <dt>Items</dt>
                    <dd>{totalItems}</dd>
                </div>
                <div className="flex justify-between">
                    <dt>Subtotal</dt>
                    <dd>{formatPrice(total)}</dd>
                </div>
                <div className="flex justify-between">
                    <dt>Shipping</dt>
                    <dd>Calculated at checkout</dd>
                </div>
            </dl>

            <div className="mt-5 flex justify-between border-t pt-5 text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
            </div>

            {blocked ? (
                <>
                    <button
                        type="button"
                        disabled
                        className="mt-6 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white opacity-50"
                    >
                        Proceed to Checkout
                        <ArrowRight size={18} />
                    </button>
                    <p className="mt-3 text-center text-xs font-medium text-red-600">
                        Remove or update unavailable items to continue.
                    </p>
                </>
            ) : (
                <Link
                    href="/checkout"
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700"
                >
                    Proceed to Checkout
                    <ArrowRight size={18} />
                </Link>
            )}

            <Link
                href="/products"
                className="mt-4 block text-center text-sm font-medium text-gray-600 transition hover:text-blue-600"
            >
                Continue Shopping
            </Link>

            <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-gray-400">
                <ShieldCheck size={14} />
                Your cart is saved to your account
            </p>
        </aside>
    );
}