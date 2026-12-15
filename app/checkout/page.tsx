"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cartContext";
import { apiRequest } from "@/lib/api";
import ProtectedRoute from "@/components/protectedRoute";
// STOCK ISSUE
import StockIssuesAlert from "@/components/stockIssuesAlert";
import {
    getStockIssues,
    isStockError,
    type StockIssue,
} from "@/lib/stockIssues";

type DeliveryDetails = {
    fullName: string;
    phone: string;
    address: string;
    city: string;
};

type PaymentMethod = "ESEWA" | "CASH_ON_DELIVERY";

type OrderResponse = {
    message: string;
    order: {
        id: string;
    };
};

type PaymentResponse = {
    success: boolean;
    payment: {
        amount: string;
        tax_amount: string;
        total_amount: string;
        transaction_uuid: string;
        product_code: string;
        product_service_charge: string;
        product_delivery_charge: string;
        success_url: string;
        failure_url: string;
        signature: string;
        signed_field_names: string;
        paymentUrl: string;
    };
};

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, total } = useCart();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // STOCK ISSUE
    const [stockIssues, setStockIssues] = useState<StockIssue[] | null>(null);

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("ESEWA");

    const [delivery, setDelivery] = useState<DeliveryDetails>({
        fullName: "",
        phone: "",
        address: "",
        city: "",
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setDelivery({
            ...delivery,
            [e.target.name]: e.target.value,
        });
    };

    const handleCheckout = async () => {
        if (loading || cart.length === 0) return;

        try {
            setLoading(true);
            setError("");
            setStockIssues(null); // STOCK ISSUE

            const { fullName, phone, address, city } = delivery;

            if (
                !fullName.trim() ||
                !phone.trim() ||
                !address.trim() ||
                !city.trim()
            ) {
                throw new Error("Please complete all delivery fields.");
            }

            // Step 1: Create the order.
            const orderData = await apiRequest<OrderResponse>(
                "/orders",
                {
                    method: "POST",
                    body: JSON.stringify({
                        paymentMethod,
                        fullName: fullName.trim(),
                        phone: phone.trim(),
                        address: address.trim(),
                        city: city.trim(),
                    }),
                }
            );

            const orderId = orderData.order?.id;

            if (!orderId) {
                throw new Error("Order ID was not received.");
            }

            // Step 2: Handle Cash on Delivery.
            if (paymentMethod === "CASH_ON_DELIVERY") {
                window.location.href = "/orders";
                return;
            }

            // Step 3: Initiate eSewa payment.
            const paymentData = await apiRequest<PaymentResponse>(
                `/payments/esewa/${orderId}/initiate`,
                {
                    method: "POST",
                }
            );

            if (!paymentData.success || !paymentData.payment) {
                throw new Error("Could not initiate eSewa payment.");
            }

            const payment = paymentData.payment;

            // Step 4: Submit payment details to eSewa.
            const form = document.createElement("form");

            form.method = "POST";
            form.action = payment.paymentUrl;
            form.target = "_self";

            const fields = {
                amount: payment.amount,
                tax_amount: payment.tax_amount,
                total_amount: payment.total_amount,
                transaction_uuid: payment.transaction_uuid,
                product_code: payment.product_code,
                product_service_charge: payment.product_service_charge,
                product_delivery_charge: payment.product_delivery_charge,
                success_url: payment.success_url,
                failure_url: payment.failure_url,
                signed_field_names: payment.signed_field_names,
                signature: payment.signature,
            };

            Object.entries(fields).forEach(([key, value]) => {
                const input = document.createElement("input");

                input.type = "hidden";
                input.name = key;
                input.value = String(value);

                form.appendChild(input);
            });

            document.body.appendChild(form);

            HTMLFormElement.prototype.submit.call(form);

        } catch (error) {
            // STOCK ISSUE: expected business case, so show the friendly alert
            // and skip console.error (it triggers the Next.js error overlay).
            if (isStockError(error)) {
                setStockIssues(getStockIssues(error));
                setLoading(false);
                return;
            }

            console.error("Checkout error:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );

            setLoading(false);
        }
    };

    return (
        <ProtectedRoute requiredRole="CUSTOMER">
            <main className="max-w-3xl mx-auto px-6 py-12">
                <h1 className="text-3xl font-bold mb-8">
                    Checkout
                </h1>

                {cart.length === 0 ? (
                    <div className="text-center py-12">
                        <h2 className="text-xl font-semibold">
                            No products to checkout
                        </h2>

                        <Link
                            href="/"
                            className="text-blue-600 mt-5 inline-block"
                        >
                            Go Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white border rounded-2xl p-7">

                        {/* STOCK ISSUE */}
                        {stockIssues && (
                            <StockIssuesAlert
                                issues={stockIssues}
                                onResolved={() => setStockIssues(null)}
                            />
                        )}

                        <h2 className="text-xl font-bold mb-5">
                            Delivery Information
                        </h2>

                        <div className="space-y-4">
                            <input
                                name="fullName"
                                value={delivery.fullName}
                                onChange={handleChange}
                                placeholder="Full Name"
                                className="w-full border rounded-lg p-3"
                            />

                            <input
                                name="phone"
                                value={delivery.phone}
                                onChange={handleChange}
                                placeholder="Phone Number"
                                className="w-full border rounded-lg p-3"
                            />

                            <input
                                name="address"
                                value={delivery.address}
                                onChange={handleChange}
                                placeholder="Delivery Address"
                                className="w-full border rounded-lg p-3"
                            />

                            <input
                                name="city"
                                value={delivery.city}
                                onChange={handleChange}
                                placeholder="City"
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        <h2 className="text-xl font-bold mt-8 mb-5">
                            Payment Method
                        </h2>

                        <div className="space-y-3">
                            <label className="flex items-center gap-3 border rounded-xl p-4 cursor-pointer">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="ESEWA"
                                    checked={paymentMethod === "ESEWA"}
                                    onChange={() => setPaymentMethod("ESEWA")}
                                />

                                <span className="font-medium">
                                    Pay with eSewa
                                </span>
                            </label>

                            <label className="flex items-center gap-3 border rounded-xl p-4 cursor-pointer">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="CASH_ON_DELIVERY"
                                    checked={paymentMethod === "CASH_ON_DELIVERY"}
                                    onChange={() =>
                                        setPaymentMethod("CASH_ON_DELIVERY")
                                    }
                                />

                                <span className="font-medium">
                                    Cash on Delivery
                                </span>
                            </label>
                        </div>

                        <h2 className="text-xl font-bold mt-8 mb-5">
                            Order Details
                        </h2>

                        {cart.map((item) => (
                            <div
                                key={item.id}
                                className="flex justify-between py-3 border-b"
                            >
                                <span>
                                    {item.name} × {item.quantity}
                                </span>

                                <span>
                                    Rs. {(item.price * item.quantity).toLocaleString()}
                                </span>
                            </div>
                        ))}

                        <div className="flex justify-between font-bold text-xl mt-6">
                            <span>Total Amount</span>

                            <span>
                                Rs. {total.toLocaleString()}
                            </span>
                        </div>

                        {error && (
                            <p className="text-red-600 text-sm mt-4">
                                {error}
                            </p>
                        )}

                        <button
                            onClick={handleCheckout}
                            disabled={loading}
                            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-3 rounded-xl mt-7"
                        >
                            {loading
                                ? "Processing..."
                                : paymentMethod === "ESEWA"
                                    ? "Pay with eSewa"
                                    : "Place Order"}
                        </button>

                        <Link
                            href="/cart"
                            className="block text-center text-gray-500 mt-4"
                        >
                            Back to Cart
                        </Link>
                    </div>
                )}
            </main>
        </ProtectedRoute>
    );
}