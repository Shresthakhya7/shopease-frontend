"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { AdminProduct, Category } from "../types";
import { LOW_STOCK_THRESHOLD, formatRs, includesText } from "../utils";
import { invalidateLive } from "../hooks/useLiveData";
import { useFeedback } from "./feedback";
import {
    Badge,
    Card,
    EmptyState,
    ErrorBanner,
    FilterChips,
    RefreshButton,
    SearchInput,
    SectionHeader,
    ShowMore,
    TableSkeleton,
} from "./ui";

type StatusFilter = "all" | "active" | "inactive" | "low" | "out";
type SortKey = "name" | "price-desc" | "price-asc" | "stock-asc";

type Props = {
    products: AdminProduct[];
    categories: Category[];
    loading: boolean;
    error: string;
    refreshing: boolean;
    onRefresh: () => void;
    onRemoveLocal: (id: string) => void;
    onGoToCategories: () => void;
};

const PAGE_SIZE = 25;

function ProductThumb({ product }: { product: AdminProduct }) {
    const [failed, setFailed] = useState(false);

    if (!product.image || failed) {
        return (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100">
                <Package size={20} className="text-gray-400" />
            </div>
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={product.image}
            alt={product.name}
            onError={() => setFailed(true)}
            className="h-12 w-12 shrink-0 rounded-xl object-cover"
        />
    );
}

export default function ProductsTab({
    products,
    categories,
    loading,
    error,
    refreshing,
    onRefresh,
    onRemoveLocal,
    onGoToCategories,
}: Props) {
    const { toast, confirm } = useFeedback();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [sort, setSort] = useState<SortKey>("name");
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const categoryName = useMemo(() => {
        const map = new Map(categories.map((category) => [category.id, category.name]));

        return (product: AdminProduct) =>
            product.category?.name ??
            (product.categoryId ? map.get(product.categoryId) : undefined) ??
            null;
    }, [categories]);

    const counts = useMemo(
        () => ({
            all: products.length,
            active: products.filter((p) => p.isActive).length,
            inactive: products.filter((p) => !p.isActive).length,
            low: products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD)
                .length,
            out: products.filter((p) => p.stock <= 0).length,
        }),
        [products]
    );

    const filtered = useMemo(() => {
        const list = products.filter((product) => {
            if (status === "active" && !product.isActive) return false;
            if (status === "inactive" && product.isActive) return false;
            if (status === "out" && product.stock > 0) return false;
            if (
                status === "low" &&
                !(product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD)
            )
                return false;

            if (categoryFilter === "none" && (product.categoryId || product.category))
                return false;

            if (
                categoryFilter !== "all" &&
                categoryFilter !== "none" &&
                (product.categoryId ?? product.category?.id) !== categoryFilter
            )
                return false;

            return includesText(
                [product.name, product.id, product.description, categoryName(product)],
                search
            );
        });

        return list.sort((a, b) => {
            switch (sort) {
                case "price-desc":
                    return Number(b.price) - Number(a.price);
                case "price-asc":
                    return Number(a.price) - Number(b.price);
                case "stock-asc":
                    return a.stock - b.stock;
                default:
                    return a.name.localeCompare(b.name);
            }
        });
    }, [products, status, categoryFilter, search, sort, categoryName]);

    const handleDelete = async (product: AdminProduct) => {
        const confirmed = await confirm({
            title: "Delete product?",
            message: (
                <>
                    <strong>{product.name}</strong> will be permanently removed from
                    your store. This cannot be undone.
                </>
            ),
            confirmLabel: "Delete product",
            tone: "danger",
        });

        if (!confirmed) return;

        try {
            setDeletingId(product.id);

            await apiRequest(`/products/${product.id}`, { method: "DELETE" });

            onRemoveLocal(product.id);
            toast.success(`"${product.name}" was deleted.`);
            invalidateLive("products", "categories");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to delete product"
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="space-y-5">
            <SectionHeader
                title="Products"
                description="Manage everything you sell. Changes show up here automatically."
                actions={
                    <>
                        <RefreshButton onClick={onRefresh} refreshing={refreshing} />

                        <Link
                            href="/admin/products/new"
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                        >
                            <Plus size={17} />
                            Add product
                        </Link>
                    </>
                }
            />

            {error && (
                <ErrorBanner
                    message={error}
                    hasData={products.length > 0}
                    onRetry={onRefresh}
                />
            )}

            <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                    value={search}
                    onChange={(value) => {
                        setSearch(value);
                        setVisible(PAGE_SIZE);
                    }}
                    placeholder="Search name, ID or category..."
                />

                <select
                    value={categoryFilter}
                    onChange={(e) => {
                        setCategoryFilter(e.target.value);
                        setVisible(PAGE_SIZE);
                    }}
                    aria-label="Filter by category"
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                    <option value="all">All categories</option>
                    <option value="none">Uncategorized</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>

                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    aria-label="Sort products"
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                    <option value="name">Name A-Z</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="stock-asc">Stock: low to high</option>
                </select>
            </div>

            <FilterChips<StatusFilter>
                value={status}
                onChange={(value) => {
                    setStatus(value);
                    setVisible(PAGE_SIZE);
                }}
                options={[
                    { value: "all", label: "All", count: counts.all },
                    { value: "active", label: "Active", count: counts.active },
                    { value: "inactive", label: "Inactive", count: counts.inactive },
                    { value: "low", label: "Low stock", count: counts.low },
                    { value: "out", label: "Out of stock", count: counts.out },
                ]}
            />

            <Card className="overflow-hidden">
                {loading ? (
                    <TableSkeleton rows={6} cols={5} />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<Package size={28} />}
                        title={
                            products.length === 0
                                ? "No products yet"
                                : "No products match your filters"
                        }
                        description={
                            products.length === 0
                                ? "Add your first product to start selling."
                                : "Try a different search or clear a filter."
                        }
                        action={
                            products.length === 0 ? (
                                <Link
                                    href="/admin/products/new"
                                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <Plus size={17} />
                                    Add product
                                </Link>
                            ) : undefined
                        }
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Product</th>
                                    <th className="px-5 py-3 font-medium">Category</th>
                                    <th className="px-5 py-3 font-medium">Price</th>
                                    <th className="px-5 py-3 font-medium">Stock</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filtered.slice(0, visible).map((product) => {
                                    const name = categoryName(product);

                                    return (
                                        <tr
                                            key={product.id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-3">
                                                    <ProductThumb product={product} />

                                                    <div className="min-w-0">
                                                        <p className="truncate font-medium text-gray-900">
                                                            {product.name}
                                                        </p>
                                                        <p className="truncate text-xs text-gray-400">
                                                            ID: {product.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-3">
                                                {name ? (
                                                    <Badge tone="blue" dot={false}>
                                                        {name}
                                                    </Badge>
                                                ) : (
                                                    <span className="text-gray-400">
                                                        Uncategorized
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-3 font-medium text-gray-900">
                                                {formatRs(product.price)}
                                            </td>

                                            <td className="px-5 py-3">
                                                {product.stock <= 0 ? (
                                                    <Badge tone="red">Out of stock</Badge>
                                                ) : product.stock <= LOW_STOCK_THRESHOLD ? (
                                                    <Badge tone="amber">
                                                        {product.stock} left
                                                    </Badge>
                                                ) : (
                                                    <span className="text-gray-700">
                                                        {product.stock}
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-3">
                                                <Badge tone={product.isActive ? "green" : "gray"}>
                                                    {product.isActive ? "Active" : "Inactive"}
                                                </Badge>
                                            </td>

                                            <td className="px-5 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={`/admin/products/${product.id}/edit`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 font-medium text-blue-600 hover:bg-blue-50"
                                                    >
                                                        <Pencil size={14} />
                                                        Edit
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(product)}
                                                        disabled={deletingId === product.id}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={14} />
                                                        {deletingId === product.id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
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

            {categories.length === 0 && !loading && (
                <p className="text-sm text-gray-500">
                    You have no categories yet.{" "}
                    <button
                        type="button"
                        onClick={onGoToCategories}
                        className="font-medium text-blue-600 hover:underline"
                    >
                        Create one
                    </button>{" "}
                    so you can organise your products.
                </p>
            )}
        </div>
    );
}
