"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { getCategories } from "@/lib/categoryApi";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    ImageIcon,
    Loader2,
    Plus,
    Save,
} from "lucide-react";
import { Category } from "../types";
import { useLiveData } from "../hooks/useLiveData";
import { cn } from "../components/ui";

type Props =
    | { mode: "create"; productId?: undefined }
    | { mode: "edit"; productId: string };

type ApiProduct = {
    id: string;
    name: string;
    description: string | null;
    price: number | string;
    stock: number;
    image: string | null;
    isActive: boolean;
    categoryId?: string | null;
    category?: { id: string } | null;
};

type FormState = {
    name: string;
    description: string;
    price: string;
    stock: string;
    image: string;
    categoryId: string;
    isActive: boolean;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

const EMPTY_FORM: FormState = {
    name: "",
    description: "",
    price: "",
    stock: "",
    image: "",
    categoryId: "",
    isActive: true,
};

const inputClass = (invalid?: boolean) =>
    cn(
        "w-full rounded-lg border bg-white px-4 py-2.5 text-sm outline-none transition focus:ring-2",
        invalid
            ? "border-red-300 focus:border-red-500 focus:ring-red-100"
            : "border-gray-200 focus:border-blue-500 focus:ring-blue-100"
    );

function Field({
    label,
    htmlFor,
    error,
    hint,
    children,
}: {
    label: string;
    htmlFor: string;
    error?: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label
                htmlFor={htmlFor}
                className="mb-1.5 block text-sm font-medium text-gray-700"
            >
                {label}
            </label>

            {children}

            {error ? (
                <p className="mt-1.5 text-xs text-red-600">{error}</p>
            ) : (
                hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>
            )}
        </div>
    );
}

export default function ProductForm({ mode, productId }: Props) {
    const router = useRouter();
    const isEdit = mode === "edit";

    const [form, setForm] = useState<FormState>(EMPTY_FORM);
    const [loadingProduct, setLoadingProduct] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [imageFailed, setImageFailed] = useState(false);

    /* Categories come from the backend and keep refreshing, so a category
       created in another tab shows up here without reloading. */
    const categoriesLive = useLiveData<Category[]>("categories", getCategories, {
        interval: 15_000,
    });

    const categories = useMemo(
        () =>
            [...(categoriesLive.data ?? [])].sort((a, b) =>
                a.name.localeCompare(b.name)
            ),
        [categoriesLive.data]
    );

    const selectedCategoryMissing =
        !!form.categoryId &&
        categoriesLive.data !== null &&
        !categories.some((category) => category.id === form.categoryId);

    /* Load the product when editing */
    useEffect(() => {
        if (!isEdit || !productId) return;

        let cancelled = false;

        (async () => {
            try {
                setLoadingProduct(true);

                const data = await apiRequest<{ product: ApiProduct }>(
                    `/products/admin/${productId}`
                );

                if (cancelled) return;

                const product = data.product;

                setForm({
                    name: product.name,
                    description: product.description ?? "",
                    price: String(product.price),
                    stock: String(product.stock),
                    image: product.image ?? "",
                    categoryId: product.categoryId ?? product.category?.id ?? "",
                    isActive: product.isActive,
                });
            } catch (err) {
                if (!cancelled) {
                    setLoadError(
                        err instanceof Error ? err.message : "Failed to load product"
                    );
                }
            } finally {
                if (!cancelled) setLoadingProduct(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [isEdit, productId]);

    const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
        setForm((previous) => ({ ...previous, [key]: value }));
        setFieldErrors((previous) => ({ ...previous, [key]: undefined }));
        setError("");

        if (key === "image") setImageFailed(false);
    };

    const validate = (): FieldErrors => {
        const errors: FieldErrors = {};

        const price = Number(form.price);
        const stock = Number(form.stock);

        if (!form.name.trim()) errors.name = "Product name is required.";

        if (!form.price || !Number.isFinite(price) || price <= 0)
            errors.price = "Enter a price greater than 0.";

        if (form.stock === "" || !Number.isInteger(stock) || stock < 0)
            errors.stock = "Stock must be a whole number (0 or more).";

        if (form.image.trim()) {
            try {
                new URL(form.image.trim());
            } catch {
                errors.image = "Enter a valid URL, e.g. https://...";
            }
        }

        return errors;
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const errors = validate();
        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) return;

        const payload = {
            name: form.name.trim(),
            description: form.description.trim() || null,
            price: Number(form.price),
            stock: Number(form.stock),
            image: form.image.trim() || null,
            // The value is always a real Category.id coming from the backend list.
            categoryId: form.categoryId || null,
            isActive: form.isActive,
        };

        try {
            setSaving(true);

            await apiRequest(isEdit ? `/products/${productId}` : "/products", {
                method: isEdit ? "PUT" : "POST",
                body: JSON.stringify(payload),
            });

            setSuccess(
                isEdit
                    ? "Product updated successfully!"
                    : "Product created successfully!"
            );

            window.setTimeout(() => router.push("/admin?tab=products"), 800);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : isEdit
                        ? "Failed to update product"
                        : "Failed to create product"
            );
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 sm:py-10">
            <div className="mx-auto max-w-5xl">
                <Link
                    href="/admin?tab=products"
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
                >
                    <ArrowLeft size={18} />
                    Back to products
                </Link>

                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                        {isEdit ? "Edit product" : "Add new product"}
                    </h1>
                    <p className="mt-1.5 text-gray-500">
                        {isEdit
                            ? "Update your product information."
                            : "Enter the product details below."}
                    </p>
                </div>

                {loadingProduct ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
                        <Loader2 className="mx-auto animate-spin text-blue-600" />
                        <p className="mt-3 text-gray-500">Loading product...</p>
                    </div>
                ) : loadError ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
                        {loadError}
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} noValidate>
                        {error && (
                            <div
                                role="alert"
                                className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                            >
                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                {error}
                            </div>
                        )}

                        {success && (
                            <div
                                role="status"
                                className="mb-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                            >
                                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                                {success} Redirecting...
                            </div>
                        )}

                        <div className="grid gap-6 lg:grid-cols-3">
                            {/* Main details */}
                            <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
                                <h2 className="font-semibold text-gray-900">
                                    Product details
                                </h2>

                                <Field
                                    label="Product name *"
                                    htmlFor="name"
                                    error={fieldErrors.name}
                                >
                                    <input
                                        id="name"
                                        name="name"
                                        value={form.name}
                                        onChange={(e) => update("name", e.target.value)}
                                        placeholder="Enter product name"
                                        className={inputClass(!!fieldErrors.name)}
                                    />
                                </Field>

                                <Field label="Description" htmlFor="description">
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={form.description}
                                        onChange={(e) =>
                                            update("description", e.target.value)
                                        }
                                        rows={5}
                                        placeholder="Enter product description"
                                        className={inputClass()}
                                    />
                                </Field>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field
                                        label="Price (Rs.) *"
                                        htmlFor="price"
                                        error={fieldErrors.price}
                                    >
                                        <input
                                            id="price"
                                            name="price"
                                            type="number"
                                            inputMode="decimal"
                                            min="0.01"
                                            step="0.01"
                                            value={form.price}
                                            onChange={(e) => update("price", e.target.value)}
                                            placeholder="e.g. 1500"
                                            className={inputClass(!!fieldErrors.price)}
                                        />
                                    </Field>

                                    <Field
                                        label="Stock quantity *"
                                        htmlFor="stock"
                                        error={fieldErrors.stock}
                                    >
                                        <input
                                            id="stock"
                                            name="stock"
                                            type="number"
                                            inputMode="numeric"
                                            min="0"
                                            step="1"
                                            value={form.stock}
                                            onChange={(e) => update("stock", e.target.value)}
                                            placeholder="e.g. 20"
                                            className={inputClass(!!fieldErrors.stock)}
                                        />
                                    </Field>
                                </div>
                            </div>

                            {/* Side panel */}
                            <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h2 className="font-semibold text-gray-900">
                                    Organisation
                                </h2>

                                <Field
                                    label="Category"
                                    htmlFor="categoryId"
                                    hint={
                                        categoriesLive.error && categoriesLive.data === null
                                            ? undefined
                                            : "Choose where this product appears in your store."
                                    }
                                >
                                    <select
                                        id="categoryId"
                                        name="categoryId"
                                        value={form.categoryId}
                                        onChange={(e) => update("categoryId", e.target.value)}
                                        disabled={categoriesLive.loading}
                                        className={inputClass()}
                                    >
                                        <option value="">
                                            {categoriesLive.loading
                                                ? "Loading categories..."
                                                : "No category"}
                                        </option>

                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}

                                        {selectedCategoryMissing && (
                                            <option value={form.categoryId}>
                                                Unknown category (may have been deleted)
                                            </option>
                                        )}
                                    </select>

                                    {categoriesLive.error && categoriesLive.data === null && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            Couldn&apos;t load categories: {categoriesLive.error}{" "}
                                            <button
                                                type="button"
                                                onClick={categoriesLive.refresh}
                                                className="font-medium underline"
                                            >
                                                Retry
                                            </button>
                                        </p>
                                    )}

                                    {categoriesLive.data?.length === 0 && (
                                        <p className="mt-1.5 text-xs text-gray-500">
                                            No categories yet.{" "}
                                            <Link
                                                href="/admin?tab=categories"
                                                className="font-medium text-blue-600 hover:underline"
                                            >
                                                Create one
                                            </Link>
                                        </p>
                                    )}

                                    {selectedCategoryMissing && (
                                        <p className="mt-1.5 text-xs text-amber-600">
                                            The saved category no longer exists. Pick a new one
                                            or leave it empty.
                                        </p>
                                    )}
                                </Field>

                                <Field
                                    label="Image URL"
                                    htmlFor="image"
                                    error={fieldErrors.image}
                                >
                                    <input
                                        id="image"
                                        name="image"
                                        type="url"
                                        value={form.image}
                                        onChange={(e) => update("image", e.target.value)}
                                        placeholder="https://example.com/product.jpg"
                                        className={inputClass(!!fieldErrors.image)}
                                    />
                                </Field>

                                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50">
                                    {form.image.trim() && !imageFailed ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={form.image.trim()}
                                            alt="Product preview"
                                            onError={() => setImageFailed(true)}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="px-4 text-center text-xs text-gray-400">
                                            <ImageIcon className="mx-auto mb-2" size={28} />
                                            {imageFailed
                                                ? "Couldn't load this image"
                                                : "Image preview"}
                                        </div>
                                    )}
                                </div>

                                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 p-4">
                                    <span>
                                        <span className="block text-sm font-medium text-gray-900">
                                            Active
                                        </span>
                                        <span className="block text-xs text-gray-500">
                                            Visible to customers in the store
                                        </span>
                                    </span>

                                    <input
                                        name="isActive"
                                        type="checkbox"
                                        role="switch"
                                        checked={form.isActive}
                                        onChange={(e) => update("isActive", e.target.checked)}
                                        className="peer sr-only"
                                    />

                                    <span
                                        aria-hidden
                                        className="relative h-6 w-11 shrink-0 rounded-full bg-gray-300 transition peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-300 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={saving || !!success}
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : isEdit ? (
                                    <Save size={18} />
                                ) : (
                                    <Plus size={18} />
                                )}

                                {saving
                                    ? isEdit
                                        ? "Saving..."
                                        : "Creating..."
                                    : isEdit
                                        ? "Save changes"
                                        : "Create product"}
                            </button>

                            <Link
                                href="/admin?tab=products"
                                className="rounded-lg border border-gray-200 bg-white px-6 py-2.5 font-medium text-gray-600 transition hover:bg-gray-50"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
