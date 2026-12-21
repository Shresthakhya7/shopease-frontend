"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProtectedRoute from "@/components/protectedRoute";
import { apiRequest } from "@/lib/api";
import { getCategories } from "@/lib/categoryApi";
import {
    FolderTree,
    LayoutDashboard,
    Package,
    ShoppingBag,
    Truck,
    Users,
} from "lucide-react";

import {
    AdminCustomer,
    AdminOrder,
    AdminProduct,
    Category,
    DeliveryPartner,
    TabKey,
} from "./types";
import { awaitingCashVerification, shortId, timeAgo } from "./utils";
import { useLiveData, useNow } from "./hooks/useLiveData";
import { FeedbackProvider, useFeedback } from "./components/feedback";
import { RefreshButton, cn } from "./components/ui";

import OverviewTab from "./components/OverviewTab";
import ProductsTab from "./components/ProductsTab";
import OrdersTab from "./components/OrdersTab";
import CustomersTab from "./components/CustomersTab";
import DeliveryPartnersTab from "./components/DeliveryPartnersTab";
import CategoryManagement from "./categories/categoryManagement";

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
    { key: "products", label: "Products", icon: <Package size={18} /> },
    { key: "categories", label: "Categories", icon: <FolderTree size={18} /> },
    { key: "orders", label: "Orders", icon: <ShoppingBag size={18} /> },
    { key: "customers", label: "Customers", icon: <Users size={18} /> },
    { key: "delivery-partners", label: "Delivery partners", icon: <Truck size={18} /> },
];

const isTab = (value: string | null): value is TabKey =>
    TABS.some((tab) => tab.key === value);

/** Small "● Live · updated 3s ago" pill. */
function LiveIndicator({
    lastUpdated,
    offline,
}: {
    lastUpdated: number | null;
    offline: boolean;
}) {
    const now = useNow(5000);

    return (
        <div
            className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium",
                offline
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-green-200 bg-green-50 text-green-700"
            )}
            title="Data refreshes automatically in the background"
        >
            <span className="relative flex h-2 w-2">
                {!offline && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                )}
                <span
                    className={cn(
                        "relative inline-flex h-2 w-2 rounded-full",
                        offline ? "bg-amber-500" : "bg-green-500"
                    )}
                />
            </span>

            {offline ? "Reconnecting..." : "Live"}

            {lastUpdated && (
                <span className="font-normal opacity-80">
                    - updated {timeAgo(lastUpdated, now)}
                </span>
            )}
        </div>
    );
}

function AdminDashboard() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useFeedback();

    const tabParam = searchParams.get("tab");
    const activeTab: TabKey = isTab(tabParam) ? tabParam : "overview";

    const goTo = useCallback(
        (tab: TabKey) => {
            router.replace(`/admin?tab=${tab}`, { scroll: false });
        },
        [router]
    );

    /* ---------------- live data ---------------- */

    const products = useLiveData<AdminProduct[]>(
        "products",
        async () =>
            (await apiRequest<{ products: AdminProduct[] }>("/products/admin/all"))
                .products ?? [],
        { interval: 15_000 }
    );

    const orders = useLiveData<AdminOrder[]>(
        "orders",
        async () =>
            (await apiRequest<{ orders: AdminOrder[] }>("/orders/admin/all")).orders ??
            [],
        { interval: 8_000 }
    );

    const customers = useLiveData<AdminCustomer[]>(
        "customers",
        async () =>
            (await apiRequest<{ customers: AdminCustomer[] }>("/users/admin/all"))
                .customers ?? [],
        { interval: 30_000 }
    );

    const categories = useLiveData<Category[]>("categories", getCategories, {
        interval: 20_000,
    });

    const partners = useLiveData<DeliveryPartner[]>(
        "partners",
        async () =>
            (
                await apiRequest<{ partners: DeliveryPartner[] }>(
                    "/delivery/admin/delivery-partners"
                )
            ).partners ?? [],
        { interval: 10_000, enabled: activeTab === "delivery-partners" }
    );

    const productList = useMemo(() => products.data ?? [], [products.data]);
    const orderList = useMemo(() => orders.data ?? [], [orders.data]);
    const customerList = useMemo(() => customers.data ?? [], [customers.data]);
    const categoryList = useMemo(() => categories.data ?? [], [categories.data]);
    const partnerList = useMemo(() => partners.data ?? [], [partners.data]);

    /* ---------------- new order notifications ---------------- */

    const seenOrders = useRef<Set<string> | null>(null);

    useEffect(() => {
        if (orders.data === null) return;

        if (seenOrders.current === null) {
            seenOrders.current = new Set(orders.data.map((order) => order.id));
            return;
        }

        const seen = seenOrders.current;
        const fresh = orders.data.filter((order) => !seen.has(order.id));

        fresh.forEach((order) => seen.add(order.id));

        if (fresh.length === 1) {
            toast.info(
                `New order #${shortId(fresh[0].id)} from ${fresh[0].fullName || fresh[0].user.name}`
            );
        } else if (fresh.length > 1) {
            toast.info(`${fresh.length} new orders just came in`);
        }
    }, [orders.data, toast]);

    /* ---------------- header status ---------------- */

    const core = [products, orders, customers, categories];

    const lastUpdated = core.reduce<number | null>(
        (latest, item) =>
            item.lastUpdated && (!latest || item.lastUpdated > latest)
                ? item.lastUpdated
                : latest,
        null
    );

    const offline = core.some((item) => item.error !== "");
    const refreshing = core.some((item) => item.refreshing);

    const refreshAll = () => {
        void Promise.all([
            products.refresh(),
            orders.refresh(),
            customers.refresh(),
            categories.refresh(),
            activeTab === "delivery-partners" ? partners.refresh() : undefined,
        ]);
    };

    /* ---------------- sidebar badges ---------------- */

    const badges: Partial<Record<TabKey, number>> = {
        orders:
            orderList.filter((order) => order.status === "PENDING").length +
            orderList.filter(awaitingCashVerification).length,
    };

    const removeProductLocal = useCallback(
        (id: string) =>
            products.mutate((list) => list.filter((product) => product.id !== id)),
        [products.mutate]
    );

    const removeCategoryLocal = useCallback(
        (id: string) =>
            categories.mutate((list) => list.filter((category) => category.id !== id)),
        [categories.mutate]
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
                {/* Header */}
                <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            Admin Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage your ShopEase store.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <LiveIndicator lastUpdated={lastUpdated} offline={offline} />
                        <RefreshButton onClick={refreshAll} refreshing={refreshing} />
                    </div>
                </header>

                <div className="lg:flex lg:items-start lg:gap-8">
                    {/* Navigation: horizontal pills on mobile, sidebar on desktop */}
                    <nav
                        aria-label="Admin sections"
                        className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:sticky lg:top-6 lg:mb-0 lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-gray-200 lg:bg-white lg:p-3 lg:shadow-sm"
                    >
                        {TABS.map((tab) => {
                            const active = tab.key === activeTab;
                            const badge = badges[tab.key];

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => goTo(tab.key)}
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
                                        "flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition",
                                        active
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 lg:border-transparent lg:bg-transparent"
                                    )}
                                >
                                    {tab.icon}
                                    <span className="flex-1 text-left">{tab.label}</span>

                                    {!!badge && (
                                        <span
                                            className={cn(
                                                "rounded-full px-2 py-0.5 text-xs font-semibold",
                                                active
                                                    ? "bg-white/25 text-white"
                                                    : "bg-amber-100 text-amber-700"
                                            )}
                                        >
                                            {badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Content */}
                    <main className="min-w-0 flex-1">
                        {activeTab === "overview" && (
                            <OverviewTab
                                products={productList}
                                orders={orderList}
                                customers={customerList}
                                loading={orders.loading || products.loading}
                                goTo={goTo}
                            />
                        )}

                        {activeTab === "products" && (
                            <ProductsTab
                                products={productList}
                                categories={categoryList}
                                loading={products.loading}
                                error={products.error}
                                refreshing={products.refreshing}
                                onRefresh={products.refresh}
                                onRemoveLocal={removeProductLocal}
                                onGoToCategories={() => goTo("categories")}
                            />
                        )}

                        {activeTab === "categories" && (
                            <CategoryManagement
                                categories={categoryList}
                                loading={categories.loading}
                                error={categories.error}
                                refreshing={categories.refreshing}
                                onRefresh={categories.refresh}
                                onRemoveLocal={removeCategoryLocal}
                            />
                        )}

                        {activeTab === "orders" && (
                            <OrdersTab
                                orders={orderList}
                                loading={orders.loading}
                                error={orders.error}
                                refreshing={orders.refreshing}
                                onRefresh={orders.refresh}
                            />
                        )}

                        {activeTab === "customers" && (
                            <CustomersTab
                                customers={customerList}
                                loading={customers.loading}
                                error={customers.error}
                                refreshing={customers.refreshing}
                                onRefresh={customers.refresh}
                            />
                        )}

                        {activeTab === "delivery-partners" && (
                            <DeliveryPartnersTab
                                partners={partnerList}
                                loading={partners.loading}
                                error={partners.error}
                                refreshing={partners.refreshing}
                                onRefresh={partners.refresh}
                            />
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}

export default function AdminPage() {
    return (
        <ProtectedRoute requiredRole="ADMIN">
            <FeedbackProvider>
                <Suspense fallback={null}>
                    <AdminDashboard />
                </Suspense>
            </FeedbackProvider>
        </ProtectedRoute>
    );
}
