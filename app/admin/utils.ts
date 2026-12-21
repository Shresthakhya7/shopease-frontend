import type { AdminOrder } from "./types";

export const LOW_STOCK_THRESHOLD = 5;

export const ORDER_STATUSES = [
    "PENDING",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
] as const;

export const formatRs = (value: number | string | null | undefined) =>
    `Rs. ${Number(value ?? 0).toLocaleString()}`;

export const shortId = (id: string) => id.slice(-8);

export const formatDate = (value: string | number | Date) =>
    new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });

export const formatDateTime = (value: string | number | Date) =>
    new Date(value).toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });

export function timeAgo(timestamp: number, now: number) {
    const seconds = Math.max(0, Math.round((now - timestamp) / 1000));

    if (seconds < 5) return "just now";
    if (seconds < 60) return `${seconds}s ago`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    return `${Math.floor(hours / 24)}d ago`;
}

export const includesText = (
    haystack: (string | null | undefined)[],
    needle: string
) => {
    const query = needle.trim().toLowerCase();
    if (!query) return true;

    return haystack.some((value) =>
        (value ?? "").toLowerCase().includes(query)
    );
};

/** COD cash has been collected by the rider but the admin has not verified it yet. */
export const canVerifyCash = (order: AdminOrder) =>
    order.payment?.method === "CASH_ON_DELIVERY" &&
    !!order.deliveryJob?.cashCollectedAt &&
    !order.deliveryJob?.cashVerifiedAt &&
    order.payment?.status === "PENDING";

export const awaitingCashVerification = (order: AdminOrder) =>
    order.payment?.method === "CASH_ON_DELIVERY" &&
    !!order.deliveryJob?.cashCollectedAt &&
    !order.deliveryJob?.cashVerifiedAt;
