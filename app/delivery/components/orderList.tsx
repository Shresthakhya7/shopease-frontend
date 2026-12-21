import { ChevronDown } from "lucide-react";
import { MyDeliveryJob } from "../types";
import { formatCurrency, formatStatus, PAYMENT_TONE } from "../utils";
import Badge from "./ui/badge";

export default function OrderList({ orders }: { orders: MyDeliveryJob["orders"] }) {
  return (
    <details className="group mt-4 rounded-xl border border-gray-200">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-gray-800">
        Order details ({orders.length})
        <ChevronDown size={16} className="transition group-open:rotate-180" />
      </summary>

      <div className="space-y-3 border-t border-gray-200 p-3">
        {orders.map((order) => (
          <div key={order.id} className="rounded-lg bg-gray-50 p-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-gray-900">#{order.id.slice(-8)}</span>
              <span className="font-semibold">{formatCurrency(order.totalAmount)}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <span>
                {order.payment?.method === "CASH_ON_DELIVERY"
                  ? "Cash on delivery"
                  : order.payment?.method || "N/A"}
              </span>
              {order.payment && (
                <Badge tone={PAYMENT_TONE[order.payment.status]}>
                  {formatStatus(order.payment.status)}
                </Badge>
              )}
            </div>

            <ul className="mt-2 space-y-0.5 text-gray-600">
              {order.items.map((item, i) => (
                <li key={i}>
                  {item.product.name} × {item.quantity}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
