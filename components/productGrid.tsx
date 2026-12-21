
"use client";

import type { Product } from "@/lib/productApi";
import ProductCard from "./productCard";
import { PRODUCT_GRID } from "./productGridSkeleton";

type Props = {
  className?: string;
  products: Product[];
  canAddToCart: boolean;
  addingId: string | null;
  addedId: string | null;
  quantities: Map<string, number>;
  onAdd: (product: Product) => void;
};

export default function ProductGrid({
  className = "lg:grid-cols-4",
  products,
  canAddToCart,
  addingId,
  addedId,
  quantities,
  onAdd,
}: Props) {
  return (
    <div className={`${PRODUCT_GRID} ${className}`}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 4}
          canAddToCart={canAddToCart}
          inCart={quantities.get(product.id) ?? 0}
          adding={addingId === product.id}
          added={addedId === product.id}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}
