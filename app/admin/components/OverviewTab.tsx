"use client";

import {
    AlertTriangle,
    Banknote,
    Boxes,
    Package,
    ShoppingBag,
    Users,
    Wallet,
} from "lucide-react";
import {
    AdminCustomer,
    AdminOrder,
    AdminProduct,
    TabKey,
} from "../types";
import {
    LOW_STOCK_THRESHOLD,
    ORDER_STATUSES,
    awaitingCashVerification,
    formatDate,
    formatRs,
    shortId,
} from "../utils";
import {
    Card,
    EmptyState,
    StatCard,
    StatusBadge,
    TableSkeleton,
    cn,
} from "./ui";

const STATUS_BAR: Record<string, string> = {
    PENDING: "bg-amber-400",
    PROCESSING: "bg-blue-500",
    SHIPPED: "bg-purple-500",
    DELIVERED: "bg-green-500",
    CANCELLED: "bg-red-400",
};

type Props = {
    products: AdminProduct[];
    orders: AdminOrder[];
    customers: AdminCustomer[];
    loading: boolean;
    goTo: (tab: TabKey) => void;
};

export default function OverviewTab({
    products,
    orders,
    customers,
    loading,
    goTo,
}: Props) {
    const revenue = orders
        .filter((order) => order.status !== "CANCELLED")
        .reduce((total, order) => total + Number(order.totalAmount), 0);

    const countByStatus = (status: string) =>
        orders.filter((order) => order.status === status).length;

    const pendingOrders = countByStatus("PENDING");
    const activeProducts = products.filter((product) => product.isActive).length;

    const outOfStock = products.filter((product) => product.stock <= 0);
    const lowStock = products.filter(
        (product) => product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD
    );
    const cashToVerify = orders.filter(awaitingCashVerification).length;

    const recentOrders = [...orders]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 6);

    const stockAlerts = [...outOfStock, ...lowStock].slice(0, 6);

    const attention = [
        {
            label: "Pending orders",
            count: pendingOrders,
            tab: "orders" as TabKey,
            icon: <ShoppingBag size={18} />,
        },
        {
            label: "COD cash to verify",
            count: cashToVerify,
            tab: "orders" as TabKey,
            icon: <Banknote size={18} />,
        },
        {
            label: "Out of stock",
            count: outOfStock.length,
            tab: "products" as TabKey,
            icon: <Package size={18} />,
        },
        {
            label: "Low stock",
            count: lowStock.length,
            tab: "products" as TabKey,
            icon: <Boxes size={18} />,
        },
    ];

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Revenue"
                    value={formatRs(revenue)}
                    hint="Excludes cancelled orders"
                    icon={<Wallet size={22} />}
                    onClick={() => goTo("orders")}
                />

                <StatCard
                    title="Orders"
                    value={orders.length}
                    hint={`${pendingOrders} pending`}
                    icon={<ShoppingBag size={22} />}
                    onClick={() => goTo("orders")}
                />

                <StatCard
                    title="Products"
                    value={products.length}
                    hint={`${activeProducts} active`}
                    icon={<Package size={22} />}
                    onClick={() => goTo("products")}
                />

                <StatCard
                    title="Customers"
                    value={customers.length}
                    hint="Registered accounts"
                    icon={<Users size={22} />}
                    onClick={() => goTo("customers")}
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Needs attention */}
                <Card className="p-5 lg:col-span-1">
                    <h3 className="font-semibold text-gray-900">Needs attention</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Updates automatically as things change.
                    </p>

                    <ul className="mt-4 space-y-2">
                        {attention.map((item) => (
                            <li key={item.label}>
                                <button
                                    type="button"
                                    onClick={() => goTo(item.tab)}
                                    className={cn(
                                        "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition hover:bg-gray-50",
                                        item.count > 0
                                            ? "border-amber-200 bg-amber-50/50"
                                            : "border-gray-200"
                                    )}
                                >
                                    <span
                                        className={
                                            item.count > 0
                                                ? "text-amber-600"
                                                : "text-gray-400"
                                        }
                                    >
                                        {item.icon}
                                    </span>

                                    <span className="flex-1 font-medium text-gray-700">
                                        {item.label}
                                    </span>

                                    <span className="text-lg font-bold text-gray-900">
                                        {item.count}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </Card>

                {/* Order status breakdown */}
                <Card className="p-5 lg:col-span-2">
                    <h3 className="font-semibold text-gray-900">Order status</h3>

                    {orders.length === 0 ? (
                        <p className="mt-4 text-sm text-gray-500">
                            No orders yet.
                        </p>
                    ) : (
                        <>
                            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-gray-100">
                                {ORDER_STATUSES.map((status) => {
                                    const count = countByStatus(status);
                                    if (!count) return null;

                                    return (
                                        <div
                                            key={status}
                                            title={`${status}: ${count}`}
                                            className={cn(
                                                "transition-all duration-500",
                                                STATUS_BAR[status]
                                            )}
                                            style={{
                                                width: `${(count / orders.length) * 100}%`,
                                            }}
                                        />
                                    );
                                })}
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
                                {ORDER_STATUSES.map((status) => (
                                    <div key={status}>
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <span
                                                className={cn(
                                                    "h-2.5 w-2.5 rounded-full",
                                                    STATUS_BAR[status]
                                                )}
                                            />
                                            <span className="capitalize">
                                                {status.toLowerCase()}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-2xl font-bold text-gray-900">
                                            {countByStatus(status)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Recent orders */}
                <Card className="overflow-hidden lg:col-span-2">
                    <div className="flex items-center justify-between px-5 py-4">
                        <h3 className="font-semibold text-gray-900">
                            Recent orders
                        </h3>

                        <button
                            type="button"
                            onClick={() => goTo("orders")}
                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            View all
                        </button>
                    </div>

                    {loading ? (
                        <TableSkeleton rows={4} cols={4} />
                    ) : recentOrders.length === 0 ? (
                        <EmptyState
                            icon={<ShoppingBag size={26} />}
                            title="No orders yet"
                            description="New orders will appear here the moment they are placed."
                        />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[520px] text-left text-sm">
                                <thead className="border-y border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Order</th>
                                        <th className="px-5 py-3 font-medium">Customer</th>
                                        <th className="px-5 py-3 font-medium">Total</th>
                                        <th className="px-5 py-3 font-medium">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50">
                                            <td className="px-5 py-3">
                                                <p className="font-medium text-gray-900">
                                                    #{shortId(order.id)}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {formatDate(order.createdAt)}
                                                </p>
                                            </td>

                                            <td className="px-5 py-3 text-gray-700">
                                                {order.user.name}
                                            </td>

                                            <td className="px-5 py-3 font-medium text-gray-900">
                                                {formatRs(order.totalAmount)}
                                            </td>

                                            <td className="px-5 py-3">
                                                <StatusBadge status={order.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>

                {/* Stock alerts */}
                <Card className="p-5">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">Stock alerts</h3>

                        <button
                            type="button"
                            onClick={() => goTo("products")}
                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            Manage
                        </button>
                    </div>

                    {stockAlerts.length === 0 ? (
                        <p className="mt-4 text-sm text-gray-500">
                            All products are well stocked.
                        </p>
                    ) : (
                        <ul className="mt-4 space-y-3">
                            {stockAlerts.map((product) => (
                                <li
                                    key={product.id}
                                    className="flex items-center justify-between gap-3 text-sm"
                                >
                                    <span className="flex min-w-0 items-center gap-2">
                                        <AlertTriangle
                                            size={15}
                                            className={
                                                product.stock <= 0
                                                    ? "shrink-0 text-red-500"
                                                    : "shrink-0 text-amber-500"
                                            }
                                        />
                                        <span className="truncate text-gray-800">
                                            {product.name}
                                        </span>
                                    </span>

                                    <span
                                        className={cn(
                                            "shrink-0 font-semibold",
                                            product.stock <= 0
                                                ? "text-red-600"
                                                : "text-amber-600"
                                        )}
                                    >
                                        {product.stock <= 0
                                            ? "Out"
                                            : `${product.stock} left`}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </div>
    );
}
