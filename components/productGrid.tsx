import type { Product } from "@/lib/productApi";
import ProductCard from "./productCard";

type Props = {
    products: Product[];
    canAddToCart: boolean;
    addingId: string | null;
    addedId: string | null;
    quantities: Map<string, number>;
    onAdd: (product: Product) => void;
};

export default function ProductGrid({ products, canAddToCart, addingId, addedId, quantities, onAdd }: Props) {
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    priority={index < 4} // first row loads eagerly for a faster LCP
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