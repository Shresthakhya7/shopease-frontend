
"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/protectedRoute";
import ProductForm from "../../ProductForm";

function EditProductContent() {
    const params = useParams<{ id: string }>();

    return (
        <ProtectedRoute requiredRole="ADMIN">
            {params.id ? (
                <ProductForm mode="edit" productId={params.id} />
            ) : (
                <div className="p-8 text-center">
                    Loading product...
                </div>
            )}
        </ProtectedRoute>
    );
}

export default function EditProductPage() {
    return (
        <Suspense
            fallback={
                <div className="p-8 text-center">
                    Loading edit page...
                </div>
            }
        >
            <EditProductContent />
        </Suspense>
    );
}
