"use client";

import { useMemo } from "react";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/context/cartContext";
import { useCartActions } from "@/hooks/useCartActions";

import CartItemCard from "./cartItemCard";
import CartSkeleton from "./cartSkeleton";
import EmptyCart from "./emptyCart";
import ErrorBanner from "./errorBanner";
import MobileCheckoutBar from "./mobileCheckoutBar";
import OrderSummary from "./orderSummary";

export default function CartView() {
    const { cart, total, isReady } = useCart();
    const { pendingId, error, clearError, changeQuantity, remove } = useCartActions();

    const totalItems = useMemo(
        () => cart.reduce((sum, item) => sum + item.quantity, 0),
        [cart]
    );
    const hasUnavailable = useMemo(
        () => cart.some((i) => i.stock <= 0 || i.quantity > i.stock),
        [cart]
    );

    const hasItems = isReady && cart.length > 0;

    return (
        <main className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-4 pb-28 pt-10 sm:px-6 lg:px-8 lg:pb-10">
                {/* Header */}
                <header className="mb-8 flex items-center gap-3">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                        <ShoppingCart size={25} />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
                        {isReady && (
                            <p className="mt-1 text-sm text-gray-500">
                                {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
                            </p>
                        )}
                    </div>
                </header>

                {error && <ErrorBanner message={error} onClose={clearError} />}

                {!isReady ? (
                    <CartSkeleton />
                ) : !hasItems ? (
                    <EmptyCart />
                ) : (
                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
                        <section aria-label="Cart items" className="space-y-4 lg:col-span-2">
                            {cart.map((item) => (
                                <CartItemCard
                                    key={item.id}
                                    item={item}
                                    pending={pendingId === item.id}
                                    disabled={pendingId !== null}
                                    onQuantityChange={changeQuantity}
                                    onRemove={remove}
                                />
                            ))}
                        </section>

                        <div className="hidden lg:block">
                            <OrderSummary totalItems={totalItems} total={total} blocked={hasUnavailable} />            </div>
                    </div>
                )}
            </div>

            {hasItems && <MobileCheckoutBar total={total} blocked={hasUnavailable} />}    </main>
    );
}