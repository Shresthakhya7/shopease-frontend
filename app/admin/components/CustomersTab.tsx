"use client";

import { useMemo, useState } from "react";
import { ShoppingBag, Users, Wallet } from "lucide-react";
import { AdminCustomer } from "../types";
import {
    formatDate,
    formatDateTime,
    formatRs,
    includesText,
    shortId,
} from "../utils";
import {
    Avatar,
    Card,
    DetailRow,
    DetailSection,
    EmptyState,
    ErrorBanner,
    Modal,
    RefreshButton,
    SearchInput,
    SectionHeader,
    ShowMore,
    StatCard,
    StatusBadge,
    TableSkeleton,
} from "./ui";

type Props = {
    customers: AdminCustomer[];
    loading: boolean;
    error: string;
    refreshing: boolean;
    onRefresh: () => void;
};

const PAGE_SIZE = 25;

export default function CustomersTab({
    customers,
    loading,
    error,
    refreshing,
    onRefresh,
}: Props) {
    const [search, setSearch] = useState("");
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const selected = customers.find((customer) => customer.id === selectedId) ?? null;

    const totalOrders = customers.reduce((sum, c) => sum + c.totalOrders, 0);
    const totalSpent = customers.reduce((sum, c) => sum + Number(c.totalSpent), 0);

    const filtered = useMemo(
        () =>
            customers
                .filter((customer) =>
                    includesText([customer.name, customer.email, customer.id], search)
                )
                .sort((a, b) => Number(b.totalSpent) - Number(a.totalSpent)),
        [customers, search]
    );

    return (
        <div className="space-y-5">
            <SectionHeader
                title="Customers"
                description="Registered customers and their purchase history, sorted by spend."
                actions={<RefreshButton onClick={onRefresh} refreshing={refreshing} />}
            />

            {error && (
                <ErrorBanner
                    message={error}
                    hasData={customers.length > 0}
                    onRetry={onRefresh}
                />
            )}

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    title="Total customers"
                    value={customers.length}
                    icon={<Users size={22} />}
                />
                <StatCard
                    title="Total orders"
                    value={totalOrders}
                    icon={<ShoppingBag size={22} />}
                />
                <StatCard
                    title="Customer spending"
                    value={formatRs(totalSpent)}
                    icon={<Wallet size={22} />}
                />
            </div>

            <SearchInput
                value={search}
                onChange={(value) => {
                    setSearch(value);
                    setVisible(PAGE_SIZE);
                }}
                placeholder="Search name or email..."
            />

            <Card className="overflow-hidden">
                {loading ? (
                    <TableSkeleton rows={6} cols={5} />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<Users size={28} />}
                        title={
                            customers.length === 0
                                ? "No customers yet"
                                : "No customers match your search"
                        }
                        description={
                            customers.length === 0
                                ? "Customers will appear here as soon as they register."
                                : undefined
                        }
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Customer</th>
                                    <th className="px-5 py-3 font-medium">Orders</th>
                                    <th className="px-5 py-3 font-medium">Total spent</th>
                                    <th className="px-5 py-3 font-medium">Registered</th>
                                    <th className="px-5 py-3 text-right font-medium">
                                        Details
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filtered.slice(0, visible).map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar name={customer.name} />

                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-gray-900">
                                                        {customer.name}
                                                    </p>
                                                    <p className="truncate text-xs text-gray-500">
                                                        {customer.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-3">{customer.totalOrders}</td>

                                        <td className="px-5 py-3 font-medium text-gray-900">
                                            {formatRs(customer.totalSpent)}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                                            {formatDate(customer.createdAt)}
                                        </td>

                                        <td className="px-5 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedId(customer.id)}
                                                className="rounded-lg border border-gray-200 px-3 py-1.5 font-medium text-blue-600 hover:bg-blue-50"
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <ShowMore
                    shown={Math.min(visible, filtered.length)}
                    total={filtered.length}
                    onMore={() => setVisible((value) => value + PAGE_SIZE)}
                />
            </Card>

            {selected && (
                <Modal
                    title={selected.name}
                    subtitle={selected.email}
                    onClose={() => setSelectedId(null)}
                    footer={
                        <button
                            type="button"
                            onClick={() => setSelectedId(null)}
                            className="ml-auto block rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
                        >
                            Close
                        </button>
                    }
                >
                    <div className="space-y-6">
                        <DetailSection title="Profile">
                            <DetailRow label="Customer ID">{selected.id}</DetailRow>
                            <DetailRow label="Registered">
                                {formatDateTime(selected.createdAt)}
                            </DetailRow>
                        </DetailSection>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-xl bg-gray-50 p-4">
                                <p className="text-sm text-gray-500">Total orders</p>
                                <p className="mt-1 text-2xl font-bold">
                                    {selected.totalOrders}
                                </p>
                            </div>

                            <div className="rounded-xl bg-gray-50 p-4">
                                <p className="text-sm text-gray-500">Total spent</p>
                                <p className="mt-1 text-2xl font-bold">
                                    {formatRs(selected.totalSpent)}
                                </p>
                            </div>
                        </div>

                        <DetailSection title="Order history">
                            {selected.orders.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    This customer has not placed any orders.
                                </p>
                            ) : (
                                <ul className="space-y-2">
                                    {selected.orders.map((order) => (
                                        <li
                                            key={order.id}
                                            className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4"
                                        >
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    Order #{shortId(order.id)}
                                                </p>
                                                <p className="mt-0.5 text-xs text-gray-500">
                                                    {formatDate(order.createdAt)}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <StatusBadge status={order.status} />
                                                <span className="whitespace-nowrap font-semibold">
                                                    {formatRs(order.totalAmount)}
                                                </span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </DetailSection>
                    </div>
                </Modal>
            )}
        </div>
    );
}
