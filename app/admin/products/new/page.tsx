"use client";

import ProtectedRoute from "@/components/protectedRoute";
import ProductForm from "../ProductForm";

export default function AddProductPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <ProductForm mode="create" />
    </ProtectedRoute>
  );
}
