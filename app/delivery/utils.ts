import type { Tone } from "./components/ui/badge";
import type {
    DeliveryStatus,
    MyDeliveryJob,
    NextStatus,
    PaymentStatus,
} from "./types";

export const formatCurrency = (value: number | string | null | undefined) =>
    `Rs. ${Number(value ?? 0).toLocaleString()}`;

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

export const formatStatus = (status: string) => {
    const text = status.replaceAll("_", " ").toLowerCase();
    return text.charAt(0).toUpperCase() + text.slice(1);
};

export const mapsUrl = (address: string, city: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${address}, ${city}`
    )}`;

export function timeAgo(value: string | number, now: number) {
    const seconds = Math.max(0, Math.round((now - new Date(value).getTime()) / 1000));

    if (seconds < 45) return "just now";

    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;

    return `${Math.floor(hours / 24)} d ago`;
}

export const STATUS_STEPS: { key: DeliveryStatus; label: string }[] = [
    { key: "ACCEPTED", label: "Accepted" },
    { key: "PICKED_UP", label: "Picked up" },
    { key: "OUT_FOR_DELIVERY", label: "On the way" },
    { key: "DELIVERED", label: "Delivered" },
];

/** What the primary button does for each in-progress status. */
export const NEXT_ACTION: Record<
    Exclude<DeliveryStatus, "DELIVERED">,
    { status: NextStatus; label: string }
> = {
    ACCEPTED: { status: "PICKED_UP", label: "Mark as picked up" },
    PICKED_UP: { status: "OUT_FOR_DELIVERY", label: "Start delivery" },
    OUT_FOR_DELIVERY: { status: "DELIVERED", label: "Mark as delivered" },
};

/** Sort weight: jobs closest to completion first. */
export const STATUS_RANK: Record<DeliveryStatus, number> = {
    OUT_FOR_DELIVERY: 0,
    PICKED_UP: 1,
    ACCEPTED: 2,
    DELIVERED: 3,
};

export const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
    PENDING: "amber",
    COMPLETE: "green",
    FAILED: "red",
    REFUNDED: "gray",
};

/** Cash-on-delivery summary for a job. */
export function getCodInfo(job: MyDeliveryJob) {
    const codOrders = job.orders.filter(
        (order) => order.payment?.method === "CASH_ON_DELIVERY"
    );

    const pending = codOrders.filter((order) => order.payment?.status === "PENDING");

    return {
        hasCod: codOrders.length > 0,
        hasPendingCod: pending.length > 0,
        codTotal: codOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0),
        pendingAmount: pending.reduce((sum, order) => sum + Number(order.totalAmount), 0),
    };
}

/** COD cash the rider has collected but the admin has not verified yet. */
export function cashInHand(job: MyDeliveryJob) {
    if (!job.cashCollectedAt || job.cashVerifiedAt) return 0;

    return getCodInfo(job).codTotal;
}
