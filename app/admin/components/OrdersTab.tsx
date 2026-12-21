"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Eye, ShoppingBag } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { AdminOrder } from "../types";
import {
    ORDER_STATUSES,
    canVerifyCash,
    formatDate,
    formatDateTime,
    formatRs,
    includesText,
    shortId,
} from "../utils";
import { useFeedback } from "./feedback";
import {
    Badge,
    Card,
    DetailRow,
    DetailSection,
    EmptyState,
    ErrorBanner,
    FilterChips,
    Modal,
    RefreshButton,
    SearchInput,
    SectionHeader,
    ShowMore,
    StatusBadge,
    TableSkeleton,
} from "./ui";

type Props = {
    orders: AdminOrder[];
    loading: boolean;
    error: string;
    refreshing: boolean;
    onRefresh: () => Promise<void> | void;
};

type StatusFilter = "ALL" | (typeof ORDER_STATUSES)[number];

const PAGE_SIZE = 20;

function CashStatus({ order }: { order: AdminOrder }) {
    const job = order.deliveryJob;

    if (order.payment?.method !== "CASH_ON_DELIVERY" || !job) return null;

    if (!job.cashCollectedAt)
        return <Badge tone="amber">Cash not collected</Badge>;

    if (job.cashVerifiedAt) return <Badge tone="green">Cash verified</Badge>;

    return <Badge tone="orange">Cash awaiting verification</Badge>;
}

export default function OrdersTab({
    orders,
    loading,
    error,
    refreshing,
    onRefresh,
}: Props) {
    const { toast, confirm } = useFeedback();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<StatusFilter>("ALL");
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [verifyingJobId, setVerifyingJobId] = useState<string | null>(null);

    // Always read the *live* version of the order, so the modal updates in real time.
    const selected = orders.find((order) => order.id === selectedId) ?? null;

    const sorted = useMemo(
        () =>
            [...orders].sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            ),
        [orders]
    );

    const filtered = useMemo(
        () =>
            sorted.filter(
                (order) =>
                    (status === "ALL" || order.status === status) &&
                    includesText(
                        [
                            order.id,
                            order.fullName,
                            order.user.name,
                            order.user.email,
                            order.phone,
                            order.payment?.method,
                            order.deliveryJob?.deliveryPerson?.name,
                            ...order.items.map((item) => item.product.name),
                        ],
                        search
                    )
            ),
        [sorted, status, search]
    );

    const handleVerifyCash = async (jobId: string) => {
        if (verifyingJobId) return;

        const confirmed = await confirm({
            title: "Verify COD cash",
            message:
                "Have you physically received and checked the COD cash for this delivery job?",
            confirmLabel: "Yes, verify",
        });

        if (!confirmed) return;

        try {
            setVerifyingJobId(jobId);

            const response = await apiRequest<{ message?: string }>(
                `/delivery/admin/${jobId}/verify-cash`,
                { method: "POST" }
            );

            toast.success(
                response.message || "Cash collection verified successfully."
            );

            await onRefresh();
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Failed to verify cash collection."
            );
        } finally {
            setVerifyingJobId(null);
        }
    };

    const verifyButton = (order: AdminOrder) =>
        canVerifyCash(order) ? (
            <button
                type="button"
                onClick={() => handleVerifyCash(order.deliveryJob!.id)}
                disabled={verifyingJobId !== null}
                className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <BadgeCheck size={14} />
                {verifyingJobId === order.deliveryJob!.id
                    ? "Verifying..."
                    : "Verify cash"}
            </button>
        ) : null;

    return (
        <div className="space-y-5">
            <SectionHeader
                title="Orders"
                description="New orders and delivery progress appear here automatically."
                actions={<RefreshButton onClick={onRefresh} refreshing={refreshing} />}
            />

            {error && (
                <ErrorBanner
                    message={error}
                    hasData={orders.length > 0}
                    onRetry={onRefresh}
                />
            )}

            <SearchInput
                value={search}
                onChange={(value) => {
                    setSearch(value);
                    setVisible(PAGE_SIZE);
                }}
                placeholder="Search customer, order ID, product..."
            />

            <FilterChips<StatusFilter>
                value={status}
                onChange={(value) => {
                    setStatus(value);
                    setVisible(PAGE_SIZE);
                }}
                options={[
                    { value: "ALL", label: "All", count: orders.length },
                    ...ORDER_STATUSES.map((value) => ({
                        value,
                        label: value.charAt(0) + value.slice(1).toLowerCase(),
                        count: orders.filter((order) => order.status === value).length,
                    })),
                ]}
            />

            <Card className="overflow-hidden">
                {loading ? (
                    <TableSkeleton rows={6} cols={6} />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<ShoppingBag size={28} />}
                        title={
                            orders.length === 0
                                ? "No orders yet"
                                : "No orders match your filters"
                        }
                        description={
                            orders.length === 0
                                ? "Orders will show up here the moment customers place them."
                                : "Try a different search or status."
                        }
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[980px] text-left text-sm">
                            <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Order</th>
                                    <th className="px-5 py-3 font-medium">Customer</th>
                                    <th className="px-5 py-3 font-medium">Items</th>
                                    <th className="px-5 py-3 font-medium">Total</th>
                                    <th className="px-5 py-3 font-medium">Payment</th>
                                    <th className="px-5 py-3 font-medium">Delivery</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 text-right font-medium">
                                        Details
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filtered.slice(0, visible).map((order) => (
                                    <tr
                                        key={order.id}
                                        className="align-top transition hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-gray-900">
                                                #{shortId(order.id)}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {formatDate(order.createdAt)}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-900">
                                                {order.fullName || order.user.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {order.user.email}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {order.phone || "No phone"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-gray-700">
                                            {order.items.slice(0, 2).map((item) => (
                                                <p key={item.id} className="max-w-[200px] truncate">
                                                    {item.product.name} x {item.quantity}
                                                </p>
                                            ))}

                                            {order.items.length > 2 && (
                                                <p className="text-xs text-gray-400">
                                                    +{order.items.length - 2} more
                                                </p>
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                                            {formatRs(order.totalAmount)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="mb-1 text-xs font-medium text-gray-700">
                                                {order.payment?.method?.replaceAll("_", " ") ||
                                                    "N/A"}
                                            </p>

                                            {order.payment ? (
                                                <StatusBadge status={order.payment.status} />
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            {order.deliveryJob ? (
                                                <div className="min-w-[170px] space-y-2">
                                                    <StatusBadge status={order.deliveryJob.status} />

                                                    <p className="text-xs text-gray-600">
                                                        {order.deliveryJob.deliveryPerson?.name ||
                                                            "Waiting for rider"}
                                                    </p>

                                                    <CashStatus order={order} />

                                                    <div>
                                                        {verifyButton(order)}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">
                                                    No delivery job
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <StatusBadge status={order.status} />
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedId(order.id)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 font-medium text-blue-600 hover:bg-blue-50"
                                            >
                                                <Eye size={14} />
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
                    title={`Order #${shortId(selected.id)}`}
                    subtitle={formatDateTime(selected.createdAt)}
                    onClose={() => setSelectedId(null)}
                    footer={
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            {verifyButton(selected)}

                            <button
                                type="button"
                                onClick={() => setSelectedId(null)}
                                className="ml-auto rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
                            >
                                Close
                            </button>
                        </div>
                    }
                >
                    <div className="space-y-6 divide-y divide-gray-100 [&>*:not(:first-child)]:pt-6">
                        <DetailSection title="Order">
                            <DetailRow label="Order ID">{selected.id}</DetailRow>
                            <DetailRow label="Status">
                                <StatusBadge status={selected.status} />
                            </DetailRow>
                            <DetailRow label="Total">
                                {formatRs(selected.totalAmount)}
                            </DetailRow>
                        </DetailSection>

                        <DetailSection title="Customer & shipping">
                            <DetailRow label="Account">
                                {selected.user.name} ({selected.user.email})
                            </DetailRow>
                            <DetailRow label="Delivery name">
                                {selected.fullName || "N/A"}
                            </DetailRow>
                            <DetailRow label="Phone">{selected.phone || "N/A"}</DetailRow>
                            <DetailRow label="Address">
                                {selected.address || "N/A"}
                            </DetailRow>
                            <DetailRow label="City">{selected.city || "N/A"}</DetailRow>
                        </DetailSection>

                        <DetailSection title="Ordered products">
                            <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200">
                                {selected.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-gray-900">
                                                {item.product.name}
                                            </p>
                                            <p className="text-gray-500">
                                                {formatRs(item.price)} x {item.quantity}
                                            </p>
                                        </div>

                                        <p className="shrink-0 font-semibold text-gray-900">
                                            {formatRs(Number(item.price) * item.quantity)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </DetailSection>

                        <DetailSection title="Payment">
                            <DetailRow label="Method">
                                {selected.payment?.method?.replaceAll("_", " ") || "N/A"}
                            </DetailRow>
                            <DetailRow label="Status">
                                {selected.payment ? (
                                    <StatusBadge status={selected.payment.status} />
                                ) : (
                                    "N/A"
                                )}
                            </DetailRow>
                            <DetailRow label="Transaction UUID">
                                {selected.payment?.transactionUuid || "N/A"}
                            </DetailRow>
                            <DetailRow label="Transaction code">
                                {selected.payment?.transactionCode || "N/A"}
                            </DetailRow>
                        </DetailSection>

                        <DetailSection title="Delivery">
                            {selected.deliveryJob ? (
                                <>
                                    <DetailRow label="Job">
                                        #{shortId(selected.deliveryJob.id)}
                                    </DetailRow>
                                    <DetailRow label="Status">
                                        <StatusBadge status={selected.deliveryJob.status} />
                                    </DetailRow>
                                    <DetailRow label="Rider">
                                        {selected.deliveryJob.deliveryPerson?.name ||
                                            "Not accepted yet"}
                                    </DetailRow>

                                    {selected.payment?.method === "CASH_ON_DELIVERY" ? (
                                        <div className="mt-4 rounded-xl bg-gray-50 p-4">
                                            <p className="mb-2 text-sm font-semibold text-gray-900">
                                                COD cash collection
                                            </p>

                                            <DetailRow label="Collected">
                                                {selected.deliveryJob.cashCollectedAt
                                                    ? formatDateTime(
                                                        selected.deliveryJob.cashCollectedAt
                                                    )
                                                    : "Not yet"}
                                            </DetailRow>
                                            <DetailRow label="Verified">
                                                {selected.deliveryJob.cashVerifiedAt
                                                    ? formatDateTime(
                                                        selected.deliveryJob.cashVerifiedAt
                                                    )
                                                    : "Awaiting verification"}
                                            </DetailRow>
                                            <DetailRow label="Verified by">
                                                {selected.deliveryJob.cashVerifiedById || "N/A"}
                                            </DetailRow>
                                        </div>
                                    ) : (
                                        <p className="mt-3 text-sm text-gray-500">
                                            This order does not use Cash on Delivery.
                                        </p>
                                    )}
                                </>
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No delivery job has been created for this order.
                                </p>
                            )}
                        </DetailSection>
                    </div>
                </Modal>
            )}
        </div>
    );
}
