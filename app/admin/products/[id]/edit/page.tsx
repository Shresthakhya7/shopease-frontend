
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "@/components/protectedRoute";
import { apiRequest } from "@/lib/api";
import { ArrowLeft, Save, Loader2 } from "lucide-react";

type Product = {
    id: string;
    name: string;
    description: string | null;
    price: number | string;
    stock: number;
    image: string | null;
    isActive: boolean;
    categoryId?: string | null;
};

function EditProductForm() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        stock: "",
        image: "",
        categoryId: "",
        isActive: true,
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);

                const data = await apiRequest<{ product: Product }>(
                    `/products/admin/${params.id}`
                );

                const product = data.product;

                setFormData({
                    name: product.name,
                    description: product.description ?? "",
                    price: String(product.price),
                    stock: String(product.stock),
                    image: product.image ?? "",
                    categoryId: product.categoryId ?? "",
                    isActive: product.isActive,
                });
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load product"
                );
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchProduct();
        }
    }, [params.id]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement
        >
    ) => {
        const { name, value, type } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]:
                type === "checkbox"
                    ? (e.target as HTMLInputElement).checked
                    : value,
        }));
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const price = Number(formData.price);
        const stock = Number(formData.stock);

        if (!formData.name.trim()) {
            setError("Product name is required");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            setError("Please enter a valid price");
            return;
        }

        if (!Number.isInteger(stock) || stock < 0) {
            setError("Stock must be a non-negative whole number");
            return;
        }

        try {
            setSaving(true);

            await apiRequest(`/products/${params.id}`, {
                method: "PUT",
                body: JSON.stringify({
                    name: formData.name.trim(),
                    description: formData.description.trim() || null,
                    price,
                    stock,
                    image: formData.image.trim() || null,
                    categoryId: formData.categoryId.trim() || null,
                    isActive: formData.isActive,
                }),
            });

            setSuccess("Product updated successfully!");

            setTimeout(() => {
                router.push("/admin");
            }, 1000);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to update product"
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <ProtectedRoute requiredRole="ADMIN">
            <div className="min-h-screen bg-gray-50 px-6 py-10">
                <div className="mx-auto max-w-3xl">

                    <Link
                        href="/admin"
                        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
                    >
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </Link>

                    <h1 className="mb-2 text-3xl font-bold text-gray-900">
                        Edit Product
                    </h1>

                    <p className="mb-8 text-gray-500">
                        Update your product information.
                    </p>

                    {loading ? (
                        <div className="rounded-xl border bg-white p-10 text-center">
                            <Loader2 className="mx-auto animate-spin" />
                            <p className="mt-3 text-gray-500">
                                Loading product...
                            </p>
                        </div>
                    ) : error && !formData.name ? (
                        <div className="rounded-lg bg-red-50 p-4 text-red-600">
                            {error}
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6 rounded-xl border bg-white p-6 shadow-sm"
                        >
                            {error && (
                                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                    {success}
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Product Name *
                                </label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-lg border px-4 py-3"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={4}
                                    className="w-full rounded-lg border px-4 py-3"
                                />
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Price (Rs.) *
                                    </label>
                                    <input
                                        name="price"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-lg border px-4 py-3"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Stock *
                                    </label>
                                    <input
                                        name="stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-lg border px-4 py-3"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Image URL
                                </label>
                                <input
                                    name="image"
                                    type="url"
                                    value={formData.image}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border px-4 py-3"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Category ID
                                </label>
                                <input
                                    name="categoryId"
                                    value={formData.categoryId}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border px-4 py-3"
                                />
                            </div>

                            <label className="flex items-center gap-3">
                                <input
                                    name="isActive"
                                    type="checkbox"
                                    checked={formData.isActive}
                                    onChange={handleChange}
                                    className="h-4 w-4 accent-blue-600"
                                />
                                <span className="text-sm font-medium">
                                    Active Product
                                </span>
                            </label>

                            <div className="flex gap-3 border-t pt-6">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {saving ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <Save size={18} />
                                    )}
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                                <Link
                                    href="/admin"
                                    className="rounded-lg border px-6 py-3 text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </Link>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </ProtectedRoute>
    );
}

import { Suspense } from "react";

export default function EditProductPage() {
    return (
        <Suspense
            fallback={
                <div className="p-8 text-center">
                    Loading product...
                </div>
            }
        >
            <EditProductForm />
        </Suspense>
    );
}