export type DeliveryStatus =
    | "ACCEPTED"
    | "PICKED_UP"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED";

/** Statuses a rider can move a job *to*. */
export type NextStatus = Exclude<DeliveryStatus, "ACCEPTED">;

export type PaymentMethod = "ESEWA" | "CASH_ON_DELIVERY";

export type PaymentStatus = "PENDING" | "COMPLETE" | "FAILED" | "REFUNDED";

export type AvailableJob = {
    id: string;
    address: string;
    city: string;
    status: string;
    createdAt: string;
    _count: {
        orders: number;
    };
};

export type MyDeliveryJob = {
    id: string;
    fullName: string;
    phone: string;
    address: string;
    city: string;
    status: DeliveryStatus;
    acceptedAt: string | null;
    cashCollectedAt: string | null;
    cashVerifiedAt: string | null;
    customer: {
        id: string;
        name: string;
    };
    orders: {
        id: string;
        totalAmount: number;
        status: string;
        payment: {
            method: PaymentMethod;
            status: PaymentStatus;
        } | null;
        items: {
            quantity: number;
            product: {
                name: string;
            };
        }[];
    }[];
};
