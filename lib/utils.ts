import type { DeliveryStatus, MyDeliveryJob, NextStatus, PaymentStatus } from "./types";
import type { useCart } from "@/context/cartContext";

export const STATUS_STEPS: { key: DeliveryStatus; label: string }[] = [
  { key: "ACCEPTED", label: "Accepted" },
  { key: "PICKED_UP", label: "Picked up" },
  { key: "OUT_FOR_DELIVERY", label: "On the way" },
  { key: "DELIVERED", label: "Delivered" },
];

export const NEXT_ACTION: Record<
  Exclude<DeliveryStatus, "DELIVERED">,
  { status: NextStatus; label: string }
> = {
  ACCEPTED: { status: "PICKED_UP", label: "Mark as Picked Up" },
  PICKED_UP: { status: "OUT_FOR_DELIVERY", label: "Start Delivery" },
  OUT_FOR_DELIVERY: { status: "DELIVERED", label: "Mark as Delivered" },
};

export const PAYMENT_TONE: Record<PaymentStatus, "amber" | "green" | "red" | "gray"> = {
  PENDING: "amber",
  COMPLETE: "green",
  FAILED: "red",
  REFUNDED: "gray",
};

export const formatStatus = (value: string) => value.replaceAll("_", " ");

export const formatCurrency = (amount: number) =>
  `Rs. ${Number(amount).toLocaleString()}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatDateTime = (iso: string) => new Date(iso).toLocaleString();

export const mapsUrl = (address: string, city: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${address}, ${city}`
  )}`;

export function getCodInfo(job: MyDeliveryJob) {
  const codOrders = job.orders.filter(
    (o) => o.payment?.method === "CASH_ON_DELIVERY"
  );
  const pending = codOrders.filter((o) => o.payment?.status === "PENDING");

  return {
    hasCod: codOrders.length > 0,
    hasPendingCod: pending.length > 0,
    pendingAmount: pending.reduce((sum, o) => sum + Number(o.totalAmount), 0),
  };
}


// Derived from your context, so there's no need to guess its type name
export type CartItem = ReturnType<typeof useCart>["cart"][number];

export const LOW_STOCK_THRESHOLD = 5;

export const formatPrice = (amount: number) =>
  `Rs. ${Number(amount).toLocaleString()}`;