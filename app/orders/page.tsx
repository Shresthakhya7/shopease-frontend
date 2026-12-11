
"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/protectedRoute";
import { apiRequest } from "@/lib/api";

type OrderItem = {
    id: string;
    quantity: number;
    price: string | number;
    product: {
        id: string;
        name: string;
        image: string | null;
    };
};

type Order = {
    id: string;
    totalAmount: string | number;
    status: string;
    fullName: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    createdAt: string;
    items: OrderItem[];
    payment: {
        method: string;
        status: string;
        amount: string | number;
        transactionUuid: string | null;
        transactionCode: string | null;
    } | null;
};

const orderStatuses = [
    "PENDING",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
];

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedOrder, setSelectedOrder] =
        useState<Order | null>(null);

    useEffect(() => {
        async function fetchOrders() {
            try {
                setLoading(true);
                setError("");

                const data = await apiRequest<{
                    orders: Order[];
                }>("/orders/my-orders");

                setOrders(data.orders || []);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load orders"
                );
            } finally {
                setLoading(false);
            }
        }

        fetchOrders();
    }, []);

    const formatPrice = (amount: string | number) =>
        Number(amount).toLocaleString();

    const formatStatus = (status: string) =>
        status
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());

    const getOrderStatusStyle = (status: string) => {
        switch (status) {
            case "DELIVERED":
                return "bg-green-100 text-green-700";
            case "SHIPPED":
                return "bg-blue-100 text-blue-700";
            case "PROCESSING":
                return "bg-yellow-100 text-yellow-700";
            case "CANCELLED":
                return "bg-red-100 text-red-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const getPaymentStatusStyle = (status: string) => {
        switch (status) {
            case "COMPLETE":
                return "bg-green-100 text-green-700";
            case "FAILED":
                return "bg-red-100 text-red-700";
            case "PENDING":
                return "bg-yellow-100 text-yellow-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const renderTracking = (status: string) => {
        if (status === "CANCELLED") {
            return (
                <div className="rounded-lg bg-red-50 p-4 text-red-700">
                    This order has been cancelled.
                </div>
            );
        }

        const currentIndex = orderStatuses.indexOf(status);

        return (
            <div className="space-y-5">
                {orderStatuses.map((step, index) => {
                    const completed = index <= currentIndex;
                    const isLast =
                        index === orderStatuses.length - 1;

                    return (
                        <div
                            key={step}
                            className="flex items-start gap-3"
                        >
                            <div className="flex flex-col items-center">
                                <div
                                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                                        completed
                                            ? "bg-green-600 text-white"
                                            : "bg-gray-200 text-gray-500"
                                    }`}
                                >
                                    {completed ? "✓" : index + 1}
                                </div>

                                {!isLast && (
                                    <div
                                        className={`h-8 w-1 ${
                                            index < currentIndex
                                                ? "bg-green-600"
                                                : "bg-gray-200"
                                        }`}
                                    />
                                )}
                            </div>

                            <div className="pt-1">
                                <p
                                    className={`font-medium ${
                                        completed
                                            ? "text-green-700"
                                            : "text-gray-400"
                                    }`}
                                >
                                    {formatStatus(step)}
                                </p>

                                <p className="text-xs text-gray-500">
                                    {[
                                        "Your order has been received.",
                                        "Your order is being prepared.",
                                        "Your order is on its way.",
                                        "Your order has been delivered.",
                                    ][index]}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <ProtectedRoute requiredRole="CUSTOMER">
            <main className="mx-auto min-h-screen max-w-7xl px-4 py-10">

                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">
                        My Orders
                    </h1>

                    <p className="mt-2 text-gray-500">
                        View your purchases and track your orders.
                    </p>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="py-20 text-center text-gray-500">
                        Loading your orders...
                    </div>
                ) : error ? (
                    <div className="rounded-xl bg-red-50 p-5 text-center text-red-600">
                        {error}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="rounded-xl border bg-white p-12 text-center">
                        <h2 className="text-xl font-semibold">
                            No orders yet
                        </h2>

                        <p className="mt-2 text-gray-500">
                            Your orders will appear here after checkout.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="rounded-xl border bg-white p-5 shadow-sm"
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                                    {/* Order ID */}
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Order ID
                                        </p>

                                        <p className="font-semibold">
                                            #{order.id.slice(-8)}
                                        </p>

                                        <p className="mt-2 text-sm text-gray-500">
                                            {new Date(
                                                order.createdAt
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>

                                    {/* Total */}
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Total Amount
                                        </p>

                                        <p className="text-lg font-bold">
                                            Rs. {formatPrice(
                                                order.totalAmount
                                            )}
                                        </p>
                                    </div>

                                    {/* Order Status */}
                                    <div>
                                        <p className="mb-2 text-sm text-gray-500">
                                            Order Status
                                        </p>

                                        <span
                                            className={`rounded-full px-3 py-1 text-sm font-medium ${getOrderStatusStyle(order.status)}`}
                                        >
                                            {formatStatus(order.status)}
                                        </span>
                                    </div>

                                    {/* Payment Status */}
                                    <div>
                                        <p className="mb-2 text-sm text-gray-500">
                                            Payment Status
                                        </p>

                                        <span
                                            className={`rounded-full px-3 py-1 text-sm font-medium ${getPaymentStatusStyle(order.payment?.status || "PENDING")}`}
                                        >
                                            {formatStatus(
                                                order.payment?.status || "PENDING"
                                            )}
                                        </span>
                                    </div>

                                    {/* View Details */}
                                    <button
                                        onClick={() =>
                                            setSelectedOrder(order)
                                        }
                                        className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800"
                                    >
                                        View Details
                                    </button>
                                </div>

                                {/* Purchased Products */}
                                <div className="mt-5 border-t pt-4">
                                    <p className="mb-3 text-sm font-medium text-gray-600">
                                        Products ({order.items.length})
                                    </p>

                                    <div className="flex flex-wrap gap-4">
                                        {order.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center gap-3"
                                            >
                                                {item.product.image ? (
                                                    <img
                                                        src={item.product.image}
                                                        alt={item.product.name}
                                                        className="h-12 w-12 rounded-lg object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500">
                                                        No image
                                                    </div>
                                                )}

                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {item.product.name}
                                                    </p>

                                                    <p className="text-xs text-gray-500">
                                                        Qty: {item.quantity}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Order Details Modal */}
                {selectedOrder && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">

                            {/* Modal Header */}
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-xl font-bold">
                                    Order Details
                                </h2>

                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    className="text-2xl text-gray-500 hover:text-black"
                                    aria-label="Close order details"
                                >
                                    &times;
                                </button>
                            </div>

                            {/* Order Information */}
                            <div className="mb-6 rounded-lg bg-gray-50 p-4">
                                <p className="text-sm text-gray-500">
                                    Order ID
                                </p>

                                <p className="font-semibold">
                                    #{selectedOrder.id}
                                </p>

                                <p className="mt-3 text-sm text-gray-500">
                                    Order Date
                                </p>

                                <p className="font-medium">
                                    {new Date(
                                        selectedOrder.createdAt
                                    ).toLocaleString()}
                                </p>

                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <p className="mb-2 text-sm text-gray-500">
                                            Order Status
                                        </p>

                                        <span
                                            className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${getOrderStatusStyle(selectedOrder.status)}`}
                                        >
                                            {formatStatus(selectedOrder.status)}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-sm text-gray-500">
                                            Payment Status
                                        </p>

                                        <span
                                            className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${getPaymentStatusStyle(selectedOrder.payment?.status || "PENDING")}`}
                                        >
                                            {formatStatus(
                                                selectedOrder.payment?.status || "PENDING"
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Order Tracking */}
                            <div className="mb-6 border-b pb-6">
                                <h3 className="mb-5 font-semibold">
                                    Order Tracking
                                </h3>

                                {renderTracking(selectedOrder.status)}
                            </div>

                            {/* Purchased Products */}
                            <h3 className="mb-3 font-semibold">
                                Purchased Products
                            </h3>

                            <div className="space-y-3">
                                {selectedOrder.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 border-b pb-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            {item.product.image ? (
                                                <img
                                                    src={item.product.image}
                                                    alt={item.product.name}
                                                    className="h-14 w-14 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500">
                                                    No image
                                                </div>
                                            )}

                                            <div>
                                                <p className="font-medium">
                                                    {item.product.name}
                                                </p>

                                                <p className="text-sm text-gray-500">
                                                    Qty: {item.quantity}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="font-semibold">
                                            Rs. {formatPrice(
                                                Number(item.price) *
                                                item.quantity
                                            )}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Payment Information */}
                            <div className="mt-6 border-t pt-4">
                                <h3 className="mb-3 font-semibold">
                                    Payment Information
                                </h3>

                                <p className="text-sm text-gray-600">
                                    Method:{" "}
                                    {selectedOrder.payment?.method || "N/A"}
                                </p>

                                <p className="mt-2 text-sm text-gray-600">
                                    Payment Amount: Rs.{" "}
                                    {formatPrice(
                                        selectedOrder.payment?.amount ||
                                        selectedOrder.totalAmount
                                    )}
                                </p>

                                <div className="mt-3">
                                    <p className="mb-2 text-sm text-gray-600">
                                        Payment Status
                                    </p>

                                    <span
                                        className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${getPaymentStatusStyle(selectedOrder.payment?.status || "PENDING")}`}
                                    >
                                        {formatStatus(
                                            selectedOrder.payment?.status || "PENDING"
                                        )}
                                    </span>
                                </div>

                                <p className="mt-3 text-lg font-bold">
                                    Total: Rs. {formatPrice(
                                        selectedOrder.totalAmount
                                    )}
                                </p>
                            </div>

                            {/* Delivery Information */}
                            <div className="mt-6 border-t pt-4">
                                <h3 className="mb-3 font-semibold">
                                    Delivery Information
                                </h3>

                                <p className="text-sm text-gray-600">
                                    {selectedOrder.fullName || "N/A"}
                                </p>

                                <p className="text-sm text-gray-600">
                                    {selectedOrder.phone || "N/A"}
                                </p>

                                <p className="text-sm text-gray-600">
                                    {selectedOrder.address || "N/A"}
                                </p>

                                <p className="text-sm text-gray-600">
                                    {selectedOrder.city || "N/A"}
                                </p>
                            </div>

                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="mt-6 w-full rounded-lg bg-black py-3 text-white hover:bg-gray-800"
                            >
                                Close
                            </button>

                        </div>
                    </div>
                )}
            </main>
        </ProtectedRoute>
    );
}
