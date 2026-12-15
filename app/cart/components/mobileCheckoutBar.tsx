import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type Props = {
    total: number;
    blocked: boolean;
};
export default function MobileCheckoutBar({ total, blocked }: Props) {
    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                <div>
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="text-lg font-bold text-gray-900">{formatPrice(total)}</p>
                </div>

                {blocked ? (
                    <button
                        type="button"
                        disabled
                        className="flex cursor-not-allowed items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white opacity-50"
                    >
                        Fix cart
                    </button>
                ) : (
                    <Link
                        href="/checkout"
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
                    >
                        Checkout
                        <ArrowRight size={18} />
                    </Link>
                )}
            </div>
        </div>
    );
}