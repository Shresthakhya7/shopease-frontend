
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/protectedRoute";
import { apiRequest } from "@/lib/api";

import {
    LayoutDashboard,
    Package,
    ShoppingBag,
    Users,
    Plus,
    RefreshCw,
} from "lucide-react";

type AdminProduct = {
    id: string;
    name: string;
    description?: string | null;
    price: number | string;
    image?: string | null;
    stock: number;
    isActive: boolean;
};

type OrderItem = {
    id: string;
    quantity: number;
    price: string;
    product: {
        id: string;
        name: string;
        image: string | null;
    };
};

type AdminOrder = {
    id: string;
    totalAmount: number;
    status: string;

    fullName?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;

    createdAt: string;

    user: {
        id: string;
        name: string;
        email: string;
    };

    items: OrderItem[];

    payment: {
        method: string;
        status: string;
        transactionUuid?: string | null;
        transactionCode?: string | null;
        amount: number;
    } | null;

    deliveryJob?: {
        id: string;
        status: string;
        deliveryPersonId: string | null;
        deliveryPerson: {
            id: string;
            name: string;
        } | null;
        cashCollectedAt: string | null;
        cashVerifiedAt: string | null;
        cashVerifiedById: string | null;
    } | null;
};

type AdminCustomer = {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    totalOrders: number;
    totalSpent: number;
    orders: {
        id: string;
        totalAmount: string | number;
        status: string;
        createdAt: string;
    }[];
};

type DeliveryJob = {
    id: string;
    address: string;
    city: string;
    status: string;
    createdAt: string;
    acceptedAt: string | null;
    pickedUpAt: string | null;
    outForDeliveryAt: string | null;
    deliveredAt: string | null;
    cashCollectedAt: string | null;
    cashVerifiedAt: string | null;
    orders: {
        id: string;
        status: string;
        totalAmount: string | number;
    }[];
};

type DeliveryPartner = {
    id: string;
    name: string;
    email: string;
    createdAt: string;

    stats: {
        totalAccepted: number;
        completed: number;
        accepted: number;
        pickedUp: number;
        outForDelivery: number;
        active: number;
    };

    jobs: DeliveryJob[];
};

export default function AdminPage() {
    const [activeTab, setActiveTab] = useState("overview");

    const [products, setProducts] = useState<AdminProduct[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [error, setError] = useState("");

    const [orders, setOrders] = useState<AdminOrder[]>([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [orderError, setOrderError] = useState("");

    const [selectedOrder, setSelectedOrder] =
        useState<AdminOrder | null>(null);

    const [customers, setCustomers] = useState<AdminCustomer[]>([]);
    const [loadingCustomers, setLoadingCustomers] = useState(false);
    const [customerError, setCustomerError] = useState("");

    const [selectedCustomer, setSelectedCustomer] =
        useState<AdminCustomer | null>(null);
    const [verifyingJobId, setVerifyingJobId] = useState<string | null>(null);
    const [deliveryPartners, setDeliveryPartners] =
        useState<DeliveryPartner[]>([]);

    const [loadingDeliveryPartners, setLoadingDeliveryPartners] =
        useState(false);

    const [deliveryPartnerError, setDeliveryPartnerError] =
        useState("");

    const [selectedDeliveryPartner, setSelectedDeliveryPartner] =
        useState<DeliveryPartner | null>(null);


    const fetchProducts = async () => {
        try {
            setLoadingProducts(true);
            setError("");

            const data = await apiRequest<{
                products: AdminProduct[];
            }>("/products/admin/all");

            setProducts(data.products || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load products"
            );
        } finally {
            setLoadingProducts(false);
        }
    };

    const handleDeleteProduct = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            await apiRequest(`/products/${id}`, {
                method: "DELETE",
            });

            setProducts((prev) =>
                prev.filter((product) => product.id !== id)
            );

            alert("Product deleted successfully");
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to delete product"
            );
        }
    };

    const fetchOrders = async () => {
        try {
            setLoadingOrders(true);
            setOrderError("");

            const data = await apiRequest<{
                orders: AdminOrder[];
            }>("/orders/admin/all");

            setOrders(data.orders || []);
        } catch (error) {
            setOrderError(
                error instanceof Error
                    ? error.message
                    : "Failed to fetch orders"
            );
        } finally {
            setLoadingOrders(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            setLoadingCustomers(true);
            setCustomerError("");

            const data = await apiRequest<{
                customers: AdminCustomer[];
            }>("/users/admin/all");

            setCustomers(data.customers || []);
        } catch (error) {
            setCustomerError(
                error instanceof Error
                    ? error.message
                    : "Failed to fetch customers"
            );
        } finally {
            setLoadingCustomers(false);
        }
    };

    const orderStatuses = [
        "PENDING",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
    ];

    const getOrderCount = (status: string) => {
        return orders.filter(
            (order) => order.status === status
        ).length;
    };

    const recentOrders = [...orders]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, 5);

    const handleVerifyCash = async (jobId: string) => {
        if (verifyingJobId) return;

        const confirmed = window.confirm(
            "Have you physically received and checked the COD cash for this delivery job?"
        );

        if (!confirmed) return;

        try {
            setVerifyingJobId(jobId);

            const response = await apiRequest<{
                message?: string;
            }>(
                `/delivery/admin/${jobId}/verify-cash`,
                {
                    method: "POST",
                }
            );

            alert(
                response.message ||
                "Cash collection verified successfully."
            );

            await fetchOrders();

            // Refresh the selected order details too.
            setSelectedOrder((previous) => {
                if (!previous) return null;

                const updatedOrder = orders.find(
                    (order) => order.id === previous.id
                );

                return updatedOrder || previous;
            });
        } catch (error) {
            console.error("Cash verification error:", error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to verify cash collection."
            );
        } finally {
            setVerifyingJobId(null);
        }
    };
    const fetchDeliveryPartners = async () => {
        try {
            setLoadingDeliveryPartners(true);
            setDeliveryPartnerError("");

            const data = await apiRequest<{
                partners: DeliveryPartner[];
            }>("/delivery/admin/delivery-partners");

            setDeliveryPartners(data.partners || []);
        } catch (error) {
            setDeliveryPartnerError(
                error instanceof Error
                    ? error.message
                    : "Failed to fetch delivery partners"
            );
        } finally {
            setLoadingDeliveryPartners(false);
        }
    };

    useEffect(() => {
        if (activeTab === "overview") {
            fetchProducts();
            fetchOrders();
            fetchCustomers();
        }

        if (activeTab === "delivery-partners") {
            fetchDeliveryPartners();
        }
    }, [activeTab]);

    return (
        <ProtectedRoute requiredRole="ADMIN">
            <div className="min-h-screen bg-gray-50">
                <div className="mx-auto max-w-7xl px-6 py-10">

                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Admin Dashboard
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Manage your ShopEase store.
                        </p>
                    </div>

                    {/* Dashboard Cards */}
                    <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        <DashboardCard
                            title="Total Products"
                            value={String(products.length)}
                            icon={<Package size={24} />}
                        />

                        <DashboardCard
                            title="Total Orders"
                            value={String(orders.length)}
                            icon={<ShoppingBag size={24} />}
                        />

                        <DashboardCard
                            title="Customers"
                            value={String(customers.length)}
                            icon={<Users size={24} />}
                        />

                        <DashboardCard
                            title="Active Products"
                            value={String(
                                products.filter(
                                    (product) => product.isActive
                                ).length
                            )}
                            icon={<LayoutDashboard size={24} />}
                        />
                    </div>

                    {/* Navigation Tabs */}
                    <div className="mb-6 flex flex-wrap gap-3">
                        {[
                            "overview",
                            "products",
                            "orders",
                            "customers",
                            "delivery-partners",
                        ].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${activeTab === tab
                                    ? "bg-blue-600 text-white"
                                    : "border bg-white text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                {tab.replaceAll("-", " ")}
                            </button>
                        ))}
                    </div>

                    {/* Main Content */}
                    <div className="rounded-xl border bg-white p-6 shadow-sm">

                        {/* Overview */}
                        {activeTab === "overview" && (
                            <div className="space-y-8">

                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">
                                        Welcome to ShopEase Admin
                                    </h2>

                                    <p className="mt-2 text-gray-500">
                                        Here's an overview of your store.
                                    </p>
                                </div>

                                {/* Order Status Summary */}
                                <section>
                                    <h3 className="mb-4 text-lg font-semibold">
                                        Order Status Summary
                                    </h3>

                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                                        {orderStatuses.map((status) => (
                                            <div
                                                key={status}
                                                className="rounded-xl border p-4"
                                            >
                                                <p className="text-sm text-gray-500">
                                                    {status.charAt(0) +
                                                        status.slice(1).toLowerCase()}
                                                </p>

                                                <p className="mt-2 text-2xl font-bold">
                                                    {getOrderCount(status)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* Recent Orders */}
                                <section>
                                    <div className="mb-4 flex items-center justify-between">
                                        <h3 className="text-lg font-semibold">
                                            Recent Orders
                                        </h3>

                                        <button
                                            onClick={() => setActiveTab("orders")}
                                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                        >
                                            View All Orders
                                        </button>
                                    </div>

                                    {loadingOrders ? (
                                        <p className="py-8 text-center text-gray-500">
                                            Loading recent orders...
                                        </p>
                                    ) : orderError ? (
                                        <div className="rounded-lg bg-red-50 p-4 text-red-600">
                                            {orderError}
                                        </div>
                                    ) : recentOrders.length === 0 ? (
                                        <div className="rounded-xl border p-8 text-center text-gray-500">
                                            No orders available yet.
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto rounded-xl border">
                                            <table className="w-full min-w-[650px] text-left text-sm">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="p-4">Order ID</th>
                                                        <th className="p-4">Customer</th>
                                                        <th className="p-4">Total</th>
                                                        <th className="p-4">Status</th>
                                                        <th className="p-4">Date</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {recentOrders.map((order) => (
                                                        <tr
                                                            key={order.id}
                                                            className="border-t"
                                                        >
                                                            <td className="p-4 font-medium">
                                                                #{order.id.slice(-8)}
                                                            </td>

                                                            <td className="p-4">
                                                                {order.user.name}
                                                            </td>

                                                            <td className="p-4 font-medium">
                                                                Rs.{" "}
                                                                {Number(
                                                                    order.totalAmount
                                                                ).toLocaleString()}
                                                            </td>

                                                            <td className="p-4">
                                                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                                                                    {order.status}
                                                                </span>
                                                            </td>

                                                            <td className="p-4 whitespace-nowrap">
                                                                {new Date(
                                                                    order.createdAt
                                                                ).toLocaleDateString()}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </section>

                                {/* Inventory Summary */}
                                <section>
                                    <h3 className="mb-4 text-lg font-semibold">
                                        Inventory Summary
                                    </h3>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="rounded-xl border p-5">
                                            <p className="text-sm text-gray-500">
                                                Active Products
                                            </p>

                                            <p className="mt-2 text-2xl font-bold">
                                                {products.filter(
                                                    (product) => product.isActive
                                                ).length}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border p-5">
                                            <p className="text-sm text-gray-500">
                                                Out of Stock Products
                                            </p>

                                            <p className="mt-2 text-2xl font-bold">
                                                {products.filter(
                                                    (product) => product.stock <= 0
                                                ).length}
                                            </p>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        )}

                        {/* Products */}
                        {activeTab === "products" && (
                            <div>
                                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            Product Management
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Manage all products in your store.
                                        </p>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={fetchProducts}
                                            disabled={loadingProducts}
                                            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                                        >
                                            <RefreshCw size={17} />
                                            Refresh
                                        </button>

                                        <Link
                                            href="/admin/products/new"
                                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                        >
                                            <Plus size={18} />
                                            Add Product
                                        </Link>
                                    </div>
                                </div>

                                {error && (
                                    <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                                        {error}
                                    </div>
                                )}

                                {loadingProducts ? (
                                    <div className="py-12 text-center text-gray-500">
                                        Loading products...
                                    </div>
                                ) : products.length === 0 ? (
                                    <div className="py-12 text-center">
                                        <Package
                                            size={40}
                                            className="mx-auto text-gray-400"
                                        />

                                        <p className="mt-3 font-medium">
                                            No products found
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[750px] text-left">
                                            <thead>
                                                <tr className="border-b bg-gray-50 text-sm text-gray-500">
                                                    <th className="p-4">Product</th>
                                                    <th className="p-4">Price</th>
                                                    <th className="p-4">Stock</th>
                                                    <th className="p-4">Status</th>
                                                    <th className="p-4">Action</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {products.map((product) => (
                                                    <tr
                                                        key={product.id}
                                                        className="border-b last:border-0 hover:bg-gray-50"
                                                    >
                                                        <td className="p-4">
                                                            <div className="flex items-center gap-3">
                                                                {product.image ? (
                                                                    <img
                                                                        src={product.image}
                                                                        alt={product.name}
                                                                        className="h-12 w-12 rounded-lg object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                                                                        <Package className="text-gray-400" />
                                                                    </div>
                                                                )}

                                                                <div>
                                                                    <p className="font-medium text-gray-900">
                                                                        {product.name}
                                                                    </p>

                                                                    <p className="text-xs text-gray-500">
                                                                        ID: {product.id}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="p-4 font-medium">
                                                            Rs.{" "}
                                                            {Number(
                                                                product.price
                                                            ).toLocaleString()}
                                                        </td>

                                                        <td className="p-4">
                                                            {product.stock}
                                                        </td>

                                                        <td className="p-4">
                                                            <span
                                                                className={`rounded-full px-3 py-1 text-xs font-medium ${product.isActive
                                                                    ? "bg-green-100 text-green-700"
                                                                    : "bg-gray-100 text-gray-600"
                                                                    }`}
                                                            >
                                                                {product.isActive
                                                                    ? "Active"
                                                                    : "Inactive"}
                                                            </span>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <Link
                                                                    href={`/admin/products/${product.id}/edit`}
                                                                    className="rounded-lg border px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                                                                >
                                                                    Edit
                                                                </Link>

                                                                <button
                                                                    onClick={() =>
                                                                        handleDeleteProduct(product.id)
                                                                    }
                                                                    className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Orders */}
                        {activeTab === "orders" && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-2xl font-bold">
                                            Orders
                                        </h2>

                                        <p className="text-gray-500">
                                            Manage customer orders, delivery assignments and payments.
                                        </p>
                                    </div>

                                    <button
                                        onClick={fetchOrders}
                                        disabled={loadingOrders}
                                        className="rounded-lg border px-4 py-2 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        {loadingOrders
                                            ? "Refreshing..."
                                            : "Refresh Orders"}
                                    </button>
                                </div>

                                {loadingOrders ? (
                                    <p className="py-10 text-center text-gray-500">
                                        Loading orders...
                                    </p>
                                ) : orderError ? (
                                    <div className="rounded-lg bg-red-50 p-4 text-red-600">
                                        {orderError}
                                    </div>
                                ) : orders.length === 0 ? (
                                    <div className="rounded-lg border p-10 text-center text-gray-500">
                                        No orders found.
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-xl border">
                                        <table className="w-full min-w-[1100px] text-left text-sm">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="p-4">Customer</th>
                                                    <th className="p-4">Products</th>
                                                    <th className="p-4">Total</th>
                                                    <th className="p-4">Payment</th>
                                                    <th className="p-4">Delivery</th>
                                                    <th className="p-4">Status</th>
                                                    <th className="p-4">Date</th>
                                                    <th className="p-4">Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {orders.map((order) => (
                                                    <tr
                                                        key={order.id}
                                                        className="border-t"
                                                    >
                                                        {/* Customer */}
                                                        <td className="p-4">
                                                            <p className="font-medium">
                                                                {order.fullName || order.user.name}
                                                            </p>

                                                            <p className="text-gray-500">
                                                                {order.user.email}
                                                            </p>

                                                            <p className="text-gray-500">
                                                                {order.phone || "No phone"}
                                                            </p>
                                                        </td>

                                                        {/* Products */}
                                                        <td className="p-4">
                                                            <div className="space-y-1">
                                                                {order.items.map((item) => (
                                                                    <p key={item.id}>
                                                                        {item.product.name} × {item.quantity}
                                                                    </p>
                                                                ))}
                                                            </div>
                                                        </td>

                                                        {/* Total */}
                                                        <td className="p-4 font-medium whitespace-nowrap">
                                                            Rs.{" "}
                                                            {Number(
                                                                order.totalAmount
                                                            ).toLocaleString()}
                                                        </td>

                                                        {/* Payment */}
                                                        <td className="p-4">
                                                            <p className="font-medium">
                                                                {order.payment?.method || "N/A"}
                                                            </p>

                                                            <span
                                                                className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium ${order.payment?.status === "COMPLETE"
                                                                    ? "bg-green-100 text-green-700"
                                                                    : "bg-yellow-100 text-yellow-700"
                                                                    }`}
                                                            >
                                                                {order.payment?.status || "N/A"}
                                                            </span>
                                                        </td>

                                                        {/* Delivery Assignment and COD Collection */}
                                                        <td className="p-4">
                                                            {order.deliveryJob ? (
                                                                <div className="min-w-[190px] space-y-3">

                                                                    {/* Delivery status */}
                                                                    <div>
                                                                        <span
                                                                            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${order.deliveryJob.status === "DELIVERED"
                                                                                ? "bg-green-100 text-green-700"
                                                                                : order.deliveryJob.status === "OUT_FOR_DELIVERY"
                                                                                    ? "bg-purple-100 text-purple-700"
                                                                                    : order.deliveryJob.status === "PICKED_UP"
                                                                                        ? "bg-indigo-100 text-indigo-700"
                                                                                        : order.deliveryJob.status === "ACCEPTED"
                                                                                            ? "bg-blue-100 text-blue-700"
                                                                                            : "bg-yellow-100 text-yellow-700"
                                                                                }`}
                                                                        >
                                                                            {order.deliveryJob.status.replaceAll("_", " ")}
                                                                        </span>
                                                                    </div>

                                                                    {/* Assigned rider */}
                                                                    <div>
                                                                        <p className="font-medium text-gray-900">
                                                                            {order.deliveryJob.deliveryPerson?.name ||
                                                                                "Waiting for rider"}
                                                                        </p>

                                                                        <p className="text-xs text-gray-500">
                                                                            Assigned Rider
                                                                        </p>
                                                                    </div>

                                                                    <p className="text-xs text-gray-400">
                                                                        Job #{order.deliveryJob.id.slice(-8)}
                                                                    </p>

                                                                    {/* COD collection */}
                                                                    {order.payment?.method === "CASH_ON_DELIVERY" && (
                                                                        <div className="space-y-2 border-t pt-3">
                                                                            <p className="text-xs font-semibold text-gray-700">
                                                                                COD Collection
                                                                            </p>

                                                                            {!order.deliveryJob.cashCollectedAt ? (
                                                                                <span className="inline-block rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-700">
                                                                                    Waiting for Cash Collection
                                                                                </span>
                                                                            ) : (
                                                                                <>
                                                                                    <div>
                                                                                        <span className="inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                                                                                            Cash Collected
                                                                                        </span>

                                                                                        <p className="mt-1 text-xs text-gray-500">
                                                                                            {new Date(
                                                                                                order.deliveryJob.cashCollectedAt
                                                                                            ).toLocaleString()}
                                                                                        </p>
                                                                                    </div>

                                                                                    {order.deliveryJob.cashVerifiedAt ? (
                                                                                        <div>
                                                                                            <span className="inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                                                                                                Admin Verified
                                                                                            </span>

                                                                                            <p className="mt-1 text-xs text-gray-500">
                                                                                                {new Date(
                                                                                                    order.deliveryJob.cashVerifiedAt
                                                                                                ).toLocaleString()}
                                                                                            </p>
                                                                                        </div>
                                                                                    ) : (
                                                                                        <div>
                                                                                            <span className="inline-block rounded-full bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700">
                                                                                                Awaiting Verification
                                                                                            </span>

                                                                                            {order.payment.status === "PENDING" && (
                                                                                                <button
                                                                                                    onClick={() =>
                                                                                                        handleVerifyCash(order.deliveryJob!.id)
                                                                                                    }
                                                                                                    disabled={verifyingJobId !== null}
                                                                                                    className="mt-2 w-full rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                                                                >
                                                                                                    {verifyingJobId === order.deliveryJob.id
                                                                                                        ? "Verifying..."
                                                                                                        : "Verify Cash"}
                                                                                                </button>
                                                                                            )}
                                                                                        </div>
                                                                                    )}
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-gray-400">
                                                                    No delivery job
                                                                </span>
                                                            )}
                                                        </td>

                                                        {/* Order Status */}
                                                        <td className="p-4">
                                                            <span
                                                                className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${order.status === "DELIVERED"
                                                                    ? "bg-green-100 text-green-700"
                                                                    : order.status === "CANCELLED"
                                                                        ? "bg-red-100 text-red-700"
                                                                        : order.status === "SHIPPED"
                                                                            ? "bg-purple-100 text-purple-700"
                                                                            : order.status === "PROCESSING"
                                                                                ? "bg-blue-100 text-blue-700"
                                                                                : "bg-yellow-100 text-yellow-700"
                                                                    }`}
                                                            >
                                                                {order.status.replaceAll("_", " ")}
                                                            </span>

                                                            <p className="mt-1 text-xs text-gray-400">
                                                                Updated by delivery workflow
                                                            </p>
                                                        </td>

                                                        {/* Date */}
                                                        <td className="p-4 whitespace-nowrap">
                                                            {new Date(
                                                                order.createdAt
                                                            ).toLocaleDateString()}
                                                        </td>

                                                        {/* Actions */}
                                                        <td className="p-4">
                                                            <button
                                                                onClick={() =>
                                                                    setSelectedOrder(order)
                                                                }
                                                                className="rounded-lg border px-3 py-2 text-blue-600 hover:bg-blue-50"
                                                            >
                                                                View Details
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Order Details Modal */}
                                {selectedOrder && (
                                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                                        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">

                                            <div className="mb-6 flex items-center justify-between">
                                                <h2 className="text-xl font-bold">
                                                    Order Details
                                                </h2>

                                                <button
                                                    onClick={() => setSelectedOrder(null)}
                                                    className="text-2xl text-gray-500 hover:text-black"
                                                >
                                                    &times;
                                                </button>
                                            </div>

                                            <div className="space-y-6">

                                                {/* Order Information */}
                                                <section>
                                                    <h3 className="mb-3 font-semibold">
                                                        Order Information
                                                    </h3>

                                                    <div className="space-y-2 text-sm">
                                                        <p>
                                                            <strong>Order ID:</strong>{" "}
                                                            {selectedOrder.id}
                                                        </p>

                                                        <p>
                                                            <strong>Status:</strong>{" "}
                                                            {selectedOrder.status}
                                                        </p>

                                                        <p>
                                                            <strong>Date:</strong>{" "}
                                                            {new Date(
                                                                selectedOrder.createdAt
                                                            ).toLocaleString()}
                                                        </p>

                                                        <p>
                                                            <strong>Total:</strong> Rs.{" "}
                                                            {Number(
                                                                selectedOrder.totalAmount
                                                            ).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </section>

                                                <hr />

                                                {/* Customer Information */}
                                                <section>
                                                    <h3 className="mb-3 font-semibold">
                                                        Customer Information
                                                    </h3>

                                                    <div className="space-y-2 text-sm">
                                                        <p>
                                                            <strong>Name:</strong>{" "}
                                                            {selectedOrder.user.name}
                                                        </p>

                                                        <p>
                                                            <strong>Email:</strong>{" "}
                                                            {selectedOrder.user.email}
                                                        </p>

                                                        <p>
                                                            <strong>Delivery Name:</strong>{" "}
                                                            {selectedOrder.fullName || "N/A"}
                                                        </p>

                                                        <p>
                                                            <strong>Phone:</strong>{" "}
                                                            {selectedOrder.phone || "N/A"}
                                                        </p>

                                                        <p>
                                                            <strong>Address:</strong>{" "}
                                                            {selectedOrder.address || "N/A"}
                                                        </p>

                                                        <p>
                                                            <strong>City:</strong>{" "}
                                                            {selectedOrder.city || "N/A"}
                                                        </p>
                                                    </div>
                                                </section>

                                                <hr />

                                                {/* Products */}
                                                <section>
                                                    <h3 className="mb-3 font-semibold">
                                                        Ordered Products
                                                    </h3>

                                                    <div className="space-y-3">
                                                        {selectedOrder.items.map((item) => (
                                                            <div
                                                                key={item.id}
                                                                className="flex items-center justify-between border-b pb-3 text-sm"
                                                            >
                                                                <div>
                                                                    <p className="font-medium">
                                                                        {item.product.name}
                                                                    </p>

                                                                    <p className="text-gray-500">
                                                                        Quantity: {item.quantity}
                                                                    </p>
                                                                </div>

                                                                <p className="font-medium">
                                                                    Rs.{" "}
                                                                    {(
                                                                        Number(item.price) *
                                                                        item.quantity
                                                                    ).toLocaleString()}
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </section>

                                                <hr />

                                                {/* Payment Information */}
                                                <section>
                                                    <h3 className="mb-3 font-semibold">
                                                        Payment Information
                                                    </h3>

                                                    <div className="space-y-2 text-sm">
                                                        <p>
                                                            <strong>Method:</strong>{" "}
                                                            {selectedOrder.payment?.method || "N/A"}
                                                        </p>

                                                        <p>
                                                            <strong>Payment Status:</strong>{" "}
                                                            {selectedOrder.payment?.status || "N/A"}
                                                        </p>

                                                        <p>
                                                            <strong>Transaction UUID:</strong>{" "}
                                                            {selectedOrder.payment?.transactionUuid || "N/A"}
                                                        </p>

                                                        <p>
                                                            <strong>Transaction Code:</strong>{" "}
                                                            {selectedOrder.payment?.transactionCode || "N/A"}
                                                        </p>
                                                    </div>
                                                </section>

                                                <hr />

                                                {/* Delivery Information */}

                                                <section className="space-y-4">
                                                    <h3 className="font-semibold">
                                                        Delivery Information
                                                    </h3>

                                                    {selectedOrder.deliveryJob ? (
                                                        <>
                                                            {/* Delivery Job Details */}
                                                            <div className="space-y-2 text-sm">
                                                                <p>
                                                                    <strong>Delivery Job:</strong>{" "}
                                                                    #{selectedOrder.deliveryJob.id.slice(-8)}
                                                                </p>

                                                                <p>
                                                                    <strong>Delivery Status:</strong>{" "}
                                                                    {selectedOrder.deliveryJob.status.replaceAll("_", " ")}
                                                                </p>

                                                                <p>
                                                                    <strong>Assigned Rider:</strong>{" "}
                                                                    {selectedOrder.deliveryJob.deliveryPerson?.name ||
                                                                        "Not accepted yet"}
                                                                </p>

                                                                <p>
                                                                    <strong>Rider ID:</strong>{" "}
                                                                    {selectedOrder.deliveryJob.deliveryPerson?.id || "N/A"}
                                                                </p>
                                                            </div>

                                                            <hr />

                                                            <div>
                                                                <h3 className="mb-3 font-semibold">
                                                                    COD Cash Collection
                                                                </h3>

                                                                {selectedOrder.payment?.method !== "CASH_ON_DELIVERY" ? (
                                                                    <p className="text-sm text-gray-500">
                                                                        This order does not use Cash on Delivery.
                                                                    </p>
                                                                ) : (
                                                                    <div className="space-y-3 rounded-lg bg-gray-50 p-4 text-sm">
                                                                        <div className="flex justify-between gap-4">
                                                                            <span className="text-gray-500">
                                                                                Collection Status
                                                                            </span>

                                                                            <span className="font-medium">
                                                                                {selectedOrder.deliveryJob.cashCollectedAt
                                                                                    ? "Cash Collected"
                                                                                    : "Not Collected"}
                                                                            </span>
                                                                        </div>

                                                                        <div className="flex justify-between gap-4">
                                                                            <span className="text-gray-500">
                                                                                Collected At
                                                                            </span>

                                                                            <span>
                                                                                {selectedOrder.deliveryJob.cashCollectedAt
                                                                                    ? new Date(
                                                                                        selectedOrder.deliveryJob.cashCollectedAt
                                                                                    ).toLocaleString()
                                                                                    : "N/A"}
                                                                            </span>
                                                                        </div>

                                                                        <div className="flex justify-between gap-4">
                                                                            <span className="text-gray-500">
                                                                                Verification
                                                                            </span>

                                                                            <span
                                                                                className={
                                                                                    selectedOrder.deliveryJob.cashVerifiedAt
                                                                                        ? "font-medium text-green-700"
                                                                                        : "font-medium text-orange-600"
                                                                                }
                                                                            >
                                                                                {selectedOrder.deliveryJob.cashVerifiedAt
                                                                                    ? "Verified"
                                                                                    : "Awaiting Verification"}
                                                                            </span>
                                                                        </div>

                                                                        <div className="flex justify-between gap-4">
                                                                            <span className="text-gray-500">
                                                                                Payment Status
                                                                            </span>

                                                                            <span className="font-medium">
                                                                                {selectedOrder.payment.status}
                                                                            </span>
                                                                        </div>

                                                                        <div className="flex justify-between gap-4">
                                                                            <span className="text-gray-500">
                                                                                Verified At
                                                                            </span>

                                                                            <span>
                                                                                {selectedOrder.deliveryJob.cashVerifiedAt
                                                                                    ? new Date(
                                                                                        selectedOrder.deliveryJob.cashVerifiedAt
                                                                                    ).toLocaleString()
                                                                                    : "N/A"}
                                                                            </span>
                                                                        </div>

                                                                        <div className="flex justify-between gap-4">
                                                                            <span className="text-gray-500">
                                                                                Verified By
                                                                            </span>

                                                                            <span>
                                                                                {selectedOrder.deliveryJob.cashVerifiedById || "N/A"}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <p className="text-sm text-gray-500">
                                                            No delivery job has been created for this order.
                                                        </p>
                                                    )}
                                                </section>
                                            </div>

                                            <button
                                                onClick={() => setSelectedOrder(null)}
                                                className="mt-6 w-full rounded-lg bg-gray-900 py-3 text-white hover:bg-gray-700"
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Customers */}
                        {activeTab === "customers" && (
                            <div className="space-y-6">

                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-2xl font-bold">
                                            Customers
                                        </h2>

                                        <p className="text-gray-500">
                                            Manage registered customers and view their purchase history.
                                        </p>
                                    </div>

                                    <button
                                        onClick={fetchCustomers}
                                        disabled={loadingCustomers}
                                        className="rounded-lg border px-4 py-2 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        {loadingCustomers
                                            ? "Refreshing..."
                                            : "Refresh Customers"}
                                    </button>
                                </div>

                                {/* Customer Statistics */}
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    <div className="rounded-xl border bg-white p-5">
                                        <p className="text-sm text-gray-500">
                                            Total Customers
                                        </p>

                                        <h3 className="mt-2 text-3xl font-bold">
                                            {customers.length}
                                        </h3>
                                    </div>

                                    <div className="rounded-xl border bg-white p-5">
                                        <p className="text-sm text-gray-500">
                                            Total Orders
                                        </p>

                                        <h3 className="mt-2 text-3xl font-bold">
                                            {customers.reduce(
                                                (total, customer) =>
                                                    total + customer.totalOrders,
                                                0
                                            )}
                                        </h3>
                                    </div>

                                    <div className="rounded-xl border bg-white p-5">
                                        <p className="text-sm text-gray-500">
                                            Total Customer Spending
                                        </p>

                                        <h3 className="mt-2 text-3xl font-bold">
                                            Rs.{" "}
                                            {customers
                                                .reduce(
                                                    (total, customer) =>
                                                        total + Number(customer.totalSpent),
                                                    0
                                                )
                                                .toLocaleString()}
                                        </h3>
                                    </div>
                                </div>

                                {loadingCustomers ? (
                                    <p className="py-10 text-center text-gray-500">
                                        Loading customers...
                                    </p>
                                ) : customerError ? (
                                    <div className="rounded-lg bg-red-50 p-4 text-red-600">
                                        {customerError}
                                    </div>
                                ) : customers.length === 0 ? (
                                    <div className="rounded-xl border p-10 text-center text-gray-500">
                                        No customers registered yet.
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-xl border bg-white">
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="p-4">Customer</th>
                                                    <th className="p-4">Email</th>
                                                    <th className="p-4">Orders</th>
                                                    <th className="p-4">Total Spent</th>
                                                    <th className="p-4">Registered</th>
                                                    <th className="p-4">Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {customers.map((customer) => (
                                                    <tr
                                                        key={customer.id}
                                                        className="border-t hover:bg-gray-50"
                                                    >
                                                        <td className="p-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                                                                    {customer.name
                                                                        .charAt(0)
                                                                        .toUpperCase()}
                                                                </div>

                                                                <span className="font-medium">
                                                                    {customer.name}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        <td className="p-4 text-gray-600">
                                                            {customer.email}
                                                        </td>

                                                        <td className="p-4">
                                                            {customer.totalOrders}
                                                        </td>

                                                        <td className="p-4 font-medium">
                                                            Rs.{" "}
                                                            {Number(
                                                                customer.totalSpent
                                                            ).toLocaleString()}
                                                        </td>

                                                        <td className="p-4 whitespace-nowrap">
                                                            {new Date(
                                                                customer.createdAt
                                                            ).toLocaleDateString()}
                                                        </td>

                                                        <td className="p-4">
                                                            <button
                                                                onClick={() =>
                                                                    setSelectedCustomer(customer)
                                                                }
                                                                className="rounded-lg border px-3 py-2 text-blue-600 hover:bg-blue-50"
                                                            >
                                                                View Details
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Customer Details Modal */}
                                {selectedCustomer && (
                                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                                        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">

                                            <div className="mb-6 flex items-center justify-between">
                                                <h2 className="text-xl font-bold">
                                                    Customer Details
                                                </h2>

                                                <button
                                                    onClick={() => setSelectedCustomer(null)}
                                                    className="text-2xl text-gray-500 hover:text-black"
                                                >
                                                    &times;
                                                </button>
                                            </div>

                                            <div className="space-y-6">
                                                <section>
                                                    <h3 className="mb-3 font-semibold">
                                                        Personal Information
                                                    </h3>

                                                    <div className="space-y-2 text-sm">
                                                        <p>
                                                            <strong>Name:</strong>{" "}
                                                            {selectedCustomer.name}
                                                        </p>

                                                        <p>
                                                            <strong>Email:</strong>{" "}
                                                            {selectedCustomer.email}
                                                        </p>

                                                        <p>
                                                            <strong>Customer ID:</strong>{" "}
                                                            {selectedCustomer.id}
                                                        </p>

                                                        <p>
                                                            <strong>Registered:</strong>{" "}
                                                            {new Date(
                                                                selectedCustomer.createdAt
                                                            ).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </section>

                                                <hr />

                                                <section>
                                                    <h3 className="mb-3 font-semibold">
                                                        Purchase Summary
                                                    </h3>

                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="rounded-lg bg-gray-50 p-4">
                                                            <p className="text-sm text-gray-500">
                                                                Total Orders
                                                            </p>

                                                            <p className="mt-2 text-2xl font-bold">
                                                                {selectedCustomer.totalOrders}
                                                            </p>
                                                        </div>

                                                        <div className="rounded-lg bg-gray-50 p-4">
                                                            <p className="text-sm text-gray-500">
                                                                Total Spent
                                                            </p>

                                                            <p className="mt-2 text-2xl font-bold">
                                                                Rs.{" "}
                                                                {Number(
                                                                    selectedCustomer.totalSpent
                                                                ).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </section>

                                                <hr />

                                                <section>
                                                    <h3 className="mb-3 font-semibold">
                                                        Order History
                                                    </h3>

                                                    {selectedCustomer.orders.length === 0 ? (
                                                        <p className="text-sm text-gray-500">
                                                            This customer has not placed any orders.
                                                        </p>
                                                    ) : (
                                                        <div className="space-y-3">
                                                            {selectedCustomer.orders.map((order) => (
                                                                <div
                                                                    key={order.id}
                                                                    className="flex items-center justify-between gap-4 rounded-lg border p-4"
                                                                >
                                                                    <div>
                                                                        <p className="font-medium">
                                                                            Order #{order.id.slice(-8)}
                                                                        </p>

                                                                        <p className="mt-1 text-xs text-gray-500">
                                                                            {new Date(
                                                                                order.createdAt
                                                                            ).toLocaleDateString()}
                                                                        </p>

                                                                        <p className="mt-1 text-xs text-gray-500">
                                                                            Status: {order.status}
                                                                        </p>
                                                                    </div>

                                                                    <p className="font-semibold whitespace-nowrap">
                                                                        Rs.{" "}
                                                                        {Number(
                                                                            order.totalAmount
                                                                        ).toLocaleString()}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </section>
                                            </div>

                                            <button
                                                onClick={() => setSelectedCustomer(null)}
                                                className="mt-6 w-full rounded-lg bg-gray-900 py-3 text-white hover:bg-gray-700"
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}


                        {/* Delivery Partners */}
                        {activeTab === "delivery-partners" && (
                            <div className="space-y-6">

                                {/* Header */}
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-2xl font-bold">
                                            Delivery Partners
                                        </h2>

                                        <p className="text-gray-500">
                                            Monitor delivery partners and their delivery performance.
                                        </p>
                                    </div>

                                    <button
                                        onClick={fetchDeliveryPartners}
                                        disabled={loadingDeliveryPartners}
                                        className="rounded-lg border px-4 py-2 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        {loadingDeliveryPartners
                                            ? "Refreshing..."
                                            : "Refresh Partners"}
                                    </button>
                                </div>

                                {/* Statistics */}
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                                    <DashboardCard
                                        title="Total Partners"
                                        value={String(deliveryPartners.length)}
                                        icon={<Users size={24} />}
                                    />

                                    <DashboardCard
                                        title="Currently Working"
                                        value={String(
                                            deliveryPartners.filter(
                                                (partner) => partner.stats.active > 0
                                            ).length
                                        )}
                                        icon={<LayoutDashboard size={24} />}
                                    />

                                    <DashboardCard
                                        title="Completed Deliveries"
                                        value={String(
                                            deliveryPartners.reduce(
                                                (total, partner) =>
                                                    total + partner.stats.completed,
                                                0
                                            )
                                        )}
                                        icon={<ShoppingBag size={24} />}
                                    />

                                    <DashboardCard
                                        title="Active Jobs"
                                        value={String(
                                            deliveryPartners.reduce(
                                                (total, partner) =>
                                                    total + partner.stats.active,
                                                0
                                            )
                                        )}
                                        icon={<Package size={24} />}
                                    />

                                </div>

                                {/* Loading */}
                                {loadingDeliveryPartners ? (
                                    <p className="py-10 text-center text-gray-500">
                                        Loading delivery partners...
                                    </p>
                                ) : deliveryPartnerError ? (
                                    <div className="rounded-lg bg-red-50 p-4 text-red-600">
                                        {deliveryPartnerError}
                                    </div>
                                ) : deliveryPartners.length === 0 ? (
                                    <div className="rounded-xl border p-10 text-center text-gray-500">
                                        No delivery partners registered yet.
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-xl border">
                                        <table className="w-full min-w-[850px] text-left text-sm">

                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="p-4">Delivery Partner</th>
                                                    <th className="p-4">Total Accepted</th>
                                                    <th className="p-4">Completed</th>
                                                    <th className="p-4">Active Jobs</th>
                                                    <th className="p-4">Current Status</th>
                                                    <th className="p-4">Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {deliveryPartners.map((partner) => (
                                                    <tr
                                                        key={partner.id}
                                                        className="border-t hover:bg-gray-50"
                                                    >
                                                        <td className="p-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                                                                    {partner.name
                                                                        .charAt(0)
                                                                        .toUpperCase()}
                                                                </div>

                                                                <div>
                                                                    <p className="font-medium">
                                                                        {partner.name}
                                                                    </p>

                                                                    <p className="text-xs text-gray-500">
                                                                        {partner.email}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="p-4">
                                                            {partner.stats.totalAccepted}
                                                        </td>

                                                        <td className="p-4 font-medium text-green-600">
                                                            {partner.stats.completed}
                                                        </td>

                                                        <td className="p-4">
                                                            {partner.stats.active}
                                                        </td>

                                                        <td className="p-4">
                                                            {partner.stats.active > 0 ? (
                                                                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                                                                    Working
                                                                </span>
                                                            ) : (
                                                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                                                                    Available
                                                                </span>
                                                            )}
                                                        </td>

                                                        <td className="p-4">
                                                            <button
                                                                onClick={() =>
                                                                    setSelectedDeliveryPartner(partner)
                                                                }
                                                                className="rounded-lg border px-3 py-2 text-blue-600 hover:bg-blue-50"
                                                            >
                                                                View Details
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>

                                        </table>
                                    </div>
                                )}

                                {/* Partner Details Modal */}
                                {selectedDeliveryPartner && (
                                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                                        <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white p-6">

                                            {/* Modal Header */}
                                            <div className="mb-6 flex items-center justify-between">
                                                <div>
                                                    <h2 className="text-xl font-bold">
                                                        {selectedDeliveryPartner.name}
                                                    </h2>

                                                    <p className="text-sm text-gray-500">
                                                        {selectedDeliveryPartner.email}
                                                    </p>
                                                </div>

                                                <button
                                                    onClick={() =>
                                                        setSelectedDeliveryPartner(null)
                                                    }
                                                    className="text-2xl text-gray-500 hover:text-black"
                                                >
                                                    &times;
                                                </button>
                                            </div>

                                            {/* Partner Statistics */}
                                            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">

                                                {[
                                                    {
                                                        label: "Total Accepted",
                                                        value: selectedDeliveryPartner.stats.totalAccepted,
                                                    },
                                                    {
                                                        label: "Completed",
                                                        value: selectedDeliveryPartner.stats.completed,
                                                    },
                                                    {
                                                        label: "Accepted",
                                                        value: selectedDeliveryPartner.stats.accepted,
                                                    },
                                                    {
                                                        label: "Picked Up",
                                                        value: selectedDeliveryPartner.stats.pickedUp,
                                                    },
                                                    {
                                                        label: "Out for Delivery",
                                                        value: selectedDeliveryPartner.stats.outForDelivery,
                                                    },
                                                    {
                                                        label: "Active",
                                                        value: selectedDeliveryPartner.stats.active,
                                                    },
                                                ].map((stat) => (
                                                    <div
                                                        key={stat.label}
                                                        className="rounded-lg border bg-gray-50 p-3"
                                                    >
                                                        <p className="text-xs text-gray-500">
                                                            {stat.label}
                                                        </p>

                                                        <p className="mt-2 text-2xl font-bold">
                                                            {stat.value}
                                                        </p>
                                                    </div>
                                                ))}

                                            </div>

                                            {/* Job History */}
                                            <h3 className="mb-4 text-lg font-semibold">
                                                Delivery Job History
                                            </h3>

                                            {selectedDeliveryPartner.jobs.length === 0 ? (
                                                <p className="rounded-lg border p-6 text-center text-gray-500">
                                                    This delivery partner has not accepted any jobs yet.
                                                </p>
                                            ) : (
                                                <div className="space-y-4">

                                                    {selectedDeliveryPartner.jobs.map((job) => (
                                                        <div
                                                            key={job.id}
                                                            className="rounded-xl border p-4"
                                                        >

                                                            <div className="flex flex-wrap items-start justify-between gap-3">

                                                                <div>
                                                                    <p className="font-semibold">
                                                                        Job #{job.id.slice(-8)}
                                                                    </p>

                                                                    <p className="mt-1 text-sm text-gray-500">
                                                                        {job.address}, {job.city}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-gray-400">
                                                                        Created:{" "}
                                                                        {new Date(
                                                                            job.createdAt
                                                                        ).toLocaleString()}
                                                                    </p>
                                                                </div>

                                                                <span
                                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${job.status === "DELIVERED"
                                                                        ? "bg-green-100 text-green-700"
                                                                        : job.status === "OUT_FOR_DELIVERY"
                                                                            ? "bg-purple-100 text-purple-700"
                                                                            : job.status === "PICKED_UP"
                                                                                ? "bg-indigo-100 text-indigo-700"
                                                                                : job.status === "ACCEPTED"
                                                                                    ? "bg-blue-100 text-blue-700"
                                                                                    : "bg-gray-100 text-gray-600"
                                                                        }`}
                                                                >
                                                                    {job.status.replaceAll("_", " ")}
                                                                </span>

                                                            </div>

                                                            {/* Timeline */}
                                                            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                                                                {[
                                                                    {
                                                                        label: "Accepted",
                                                                        date: job.acceptedAt,
                                                                    },
                                                                    {
                                                                        label: "Picked Up",
                                                                        date: job.pickedUpAt,
                                                                    },
                                                                    {
                                                                        label: "Out for Delivery",
                                                                        date: job.outForDeliveryAt,
                                                                    },
                                                                    {
                                                                        label: "Delivered",
                                                                        date: job.deliveredAt,
                                                                    },
                                                                ].map((step) => (
                                                                    <div
                                                                        key={step.label}
                                                                        className="rounded-lg bg-gray-50 p-3"
                                                                    >
                                                                        <p className="text-xs text-gray-500">
                                                                            {step.label}
                                                                        </p>

                                                                        <p className="mt-1 text-sm font-medium">
                                                                            {step.date
                                                                                ? new Date(
                                                                                    step.date
                                                                                ).toLocaleString()
                                                                                : "Not yet"}
                                                                        </p>
                                                                    </div>
                                                                ))}

                                                            </div>

                                                            {/* Related Orders */}
                                                            <div className="mt-4 border-t pt-3">

                                                                <p className="mb-2 text-sm font-semibold">
                                                                    Related Orders ({job.orders.length})
                                                                </p>

                                                                {job.orders.length === 0 ? (
                                                                    <p className="text-sm text-gray-500">
                                                                        No related orders.
                                                                    </p>
                                                                ) : (
                                                                    <div className="space-y-2">
                                                                        {job.orders.map((order) => (
                                                                            <div
                                                                                key={order.id}
                                                                                className="flex flex-wrap items-center justify-between gap-2 text-sm"
                                                                            >
                                                                                <span>
                                                                                    Order #{order.id.slice(-8)}
                                                                                </span>

                                                                                <span className="text-gray-500">
                                                                                    {order.status}
                                                                                </span>

                                                                                <span className="font-medium">
                                                                                    Rs.{" "}
                                                                                    {Number(
                                                                                        order.totalAmount
                                                                                    ).toLocaleString()}
                                                                                </span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                            </div>

                                                            {/* COD Collection */}
                                                            {job.cashCollectedAt && (
                                                                <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm">

                                                                    <p>
                                                                        <strong>COD Cash:</strong>{" "}
                                                                        Collected
                                                                    </p>

                                                                    <p className="mt-1 text-gray-500">
                                                                        Collected at:{" "}
                                                                        {new Date(
                                                                            job.cashCollectedAt
                                                                        ).toLocaleString()}
                                                                    </p>

                                                                    <p className="mt-1">
                                                                        <strong>Verification:</strong>{" "}
                                                                        {job.cashVerifiedAt
                                                                            ? "Verified"
                                                                            : "Awaiting admin verification"}
                                                                    </p>

                                                                </div>
                                                            )}

                                                        </div>
                                                    ))}

                                                </div>
                                            )}

                                            <button
                                                onClick={() =>
                                                    setSelectedDeliveryPartner(null)
                                                }
                                                className="mt-6 w-full rounded-lg bg-gray-900 py-3 text-white hover:bg-gray-700"
                                            >
                                                Close
                                            </button>

                                        </div>
                                    </div>
                                )}

                            </div>
                        )}

                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}

function DashboardCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: string;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                    {title}
                </p>

                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                    {icon}
                </div>
            </div>

            <h3 className="mt-4 text-2xl font-bold text-gray-900">
                {value}
            </h3>
        </div>
    );
}
