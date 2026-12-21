import type { Category } from "@/lib/categoryApi";

export type { Category };

export type TabKey =
    | "overview"
    | "products"
    | "categories"
    | "orders"
    | "customers"
    | "delivery-partners";

export type AdminProduct = {
    id: string;
    name: string;
    description?: string | null;
    price: number | string;
    image?: string | null;
    stock: number;
    isActive: boolean;
    categoryId?: string | null;
    category?: { id: string; name: string } | null;
};

export type OrderItem = {
    id: string;
    quantity: number;
    price: string;
    product: {
        id: string;
        name: string;
        image: string | null;
    };
};

export type AdminOrder = {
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

export type AdminCustomer = {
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

export type DeliveryJob = {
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

export type DeliveryPartner = {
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
