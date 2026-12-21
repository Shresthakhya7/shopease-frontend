"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Package, Truck, Users } from "lucide-react";
import { DeliveryPartner } from "../types";
import {
    formatDateTime,
    formatRs,
    includesText,
    shortId,
} from "../utils";
import {
    Avatar,
    Badge,
    Card,
    EmptyState,
    ErrorBanner,
    FilterChips,
    Modal,
    RefreshButton,
    SearchInput,
    SectionHeader,
    StatCard,
    StatusBadge,
    TableSkeleton,
} from "./ui";

type Props = {
    partners: DeliveryPartner[];
    loading: boolean;
    error: string;
    refreshing: boolean;
    onRefresh: () => void;
};

type Filter = "all" | "working" | "available";

export default function DeliveryPartnersTab({
    partners,
    loading,
    error,
    refreshing,
    onRefresh,
}: Props) {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<Filter>("all");
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const selected = partners.find((partner) => partner.id === selectedId) ?? null;

    const working = partners.filter((partner) => partner.stats.active > 0).length;
    const completed = partners.reduce((sum, p) => sum + p.stats.completed, 0);
    const activeJobs = partners.reduce((sum, p) => sum + p.stats.active, 0);

    const filtered = useMemo(
        () =>
            partners.filter((partner) => {
                if (filter === "working" && partner.stats.active === 0) return false;
                if (filter === "available" && partner.stats.active > 0) return false;

                return includesText([partner.name, partner.email], search);
            }),
        [partners, filter, search]
    );

    return (
        <div className="space-y-5">
            <SectionHeader
                title="Delivery partners"
                description="Live view of your riders and their delivery performance."
                actions={<RefreshButton onClick={onRefresh} refreshing={refreshing} />}
            />

            {error && (
                <ErrorBanner
                    message={error}
                    hasData={partners.length > 0}
                    onRetry={onRefresh}
                />
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total partners"
                    value={partners.length}
                    icon={<Users size={22} />}
                />
                <StatCard
                    title="Currently working"
                    value={working}
                    icon={<Truck size={22} />}
                />
                <StatCard
                    title="Completed deliveries"
                    value={completed}
                    icon={<CheckCircle2 size={22} />}
                />
                <StatCard
                    title="Active jobs"
                    value={activeJobs}
                    icon={<Package size={22} />}
                />
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search name or email..."
                />

                <FilterChips<Filter>
                    value={filter}
                    onChange={setFilter}
                    options={[
                        { value: "all", label: "All", count: partners.length },
                        { value: "working", label: "Working", count: working },
                        {
                            value: "available",
                            label: "Available",
                            count: partners.length - working,
                        },
                    ]}
                />
            </div>

            <Card className="overflow-hidden">
                {loading ? (
                    <TableSkeleton rows={5} cols={5} />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<Truck size={28} />}
                        title={
                            partners.length === 0
                                ? "No delivery partners yet"
                                : "No partners match your filters"
                        }
                        description={
                            partners.length === 0
                                ? "Riders will appear here once they register."
                                : undefined
                        }
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Partner</th>
                                    <th className="px-5 py-3 font-medium">Accepted</th>
                                    <th className="px-5 py-3 font-medium">Completed</th>
                                    <th className="px-5 py-3 font-medium">Active jobs</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 text-right font-medium">
                                        Details
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filtered.map((partner) => (
                                    <tr
                                        key={partner.id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar name={partner.name} />

                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-gray-900">
                                                        {partner.name}
                                                    </p>
                                                    <p className="truncate text-xs text-gray-500">
                                                        {partner.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-3">
                                            {partner.stats.totalAccepted}
                                        </td>

                                        <td className="px-5 py-3 font-medium text-green-600">
                                            {partner.stats.completed}
                                        </td>

                                        <td className="px-5 py-3">{partner.stats.active}</td>

                                        <td className="px-5 py-3">
                                            {partner.stats.active > 0 ? (
                                                <Badge tone="blue">Working</Badge>
                                            ) : (
                                                <Badge tone="green">Available</Badge>
                                            )}
                                        </td>

                                        <td className="px-5 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedId(partner.id)}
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
            </Card>

            {selected && (
                <Modal
                    size="xl"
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
                    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        {[
                            ["Total accepted", selected.stats.totalAccepted],
                            ["Completed", selected.stats.completed],
                            ["Accepted", selected.stats.accepted],
                            ["Picked up", selected.stats.pickedUp],
                            ["Out for delivery", selected.stats.outForDelivery],
                            ["Active", selected.stats.active],
                        ].map(([label, value]) => (
                            <div key={label} className="rounded-xl bg-gray-50 p-3">
                                <p className="text-xs text-gray-500">{label}</p>
                                <p className="mt-1 text-2xl font-bold">{value}</p>
                            </div>
                        ))}
                    </div>

                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Delivery job history
                    </h3>

                    {selected.jobs.length === 0 ? (
                        <p className="rounded-xl border border-gray-200 p-6 text-center text-sm text-gray-500">
                            This delivery partner has not accepted any jobs yet.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {selected.jobs.map((job) => (
                                <div
                                    key={job.id}
                                    className="rounded-xl border border-gray-200 p-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="font-semibold text-gray-900">
                                                Job #{shortId(job.id)}
                                            </p>
                                            <p className="mt-0.5 text-sm text-gray-500">
                                                {job.address}, {job.city}
                                            </p>
                                            <p className="mt-0.5 text-xs text-gray-400">
                                                Created {formatDateTime(job.createdAt)}
                                            </p>
                                        </div>

                                        <StatusBadge status={job.status} />
                                    </div>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        {[
                                            ["Accepted", job.acceptedAt],
                                            ["Picked up", job.pickedUpAt],
                                            ["Out for delivery", job.outForDeliveryAt],
                                            ["Delivered", job.deliveredAt],
                                        ].map(([label, date]) => (
                                            <div
                                                key={label}
                                                className="rounded-lg bg-gray-50 p-3"
                                            >
                                                <p className="text-xs text-gray-500">{label}</p>
                                                <p className="mt-1 text-sm font-medium">
                                                    {date ? formatDateTime(date) : "Not yet"}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-4 border-t border-gray-100 pt-3">
                                        <p className="mb-2 text-sm font-semibold">
                                            Related orders ({job.orders.length})
                                        </p>

                                        {job.orders.length === 0 ? (
                                            <p className="text-sm text-gray-500">
                                                No related orders.
                                            </p>
                                        ) : (
                                            <ul className="space-y-2">
                                                {job.orders.map((order) => (
                                                    <li
                                                        key={order.id}
                                                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                                                    >
                                                        <span>Order #{shortId(order.id)}</span>
                                                        <StatusBadge status={order.status} />
                                                        <span className="font-medium">
                                                            {formatRs(order.totalAmount)}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {job.cashCollectedAt && (
                                        <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm">
                                            <p>
                                                <strong>COD cash:</strong> collected{" "}
                                                {formatDateTime(job.cashCollectedAt)}
                                            </p>
                                            <p className="mt-1">
                                                <strong>Verification:</strong>{" "}
                                                {job.cashVerifiedAt
                                                    ? `Verified ${formatDateTime(job.cashVerifiedAt)}`
                                                    : "Awaiting admin verification"}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </Modal>
            )}
        </div>
    );
}
