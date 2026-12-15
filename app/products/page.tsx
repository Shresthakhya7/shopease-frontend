
// "use client";

// import { useEffect, useState } from "react";
// import { getProducts, Product } from "@/lib/productApi";
// import { useCart } from "@/context/cartContext";
// import { useAuth } from "@/context/authContext";

// export default function ProductsPage() {
//     const [products, setProducts] = useState<Product[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState("");
//     const [addingProduct, setAddingProduct] = useState<string | null>(null);

//     const { addToCart } = useCart();

//     const { user } = useAuth();
//     const isAdmin = user?.role === "ADMIN";

//     useEffect(() => {
//         async function loadProducts() {
//             try {
//                 const data = await getProducts();
//                 setProducts(data);
//             } catch (err) {
//                 setError(
//                     err instanceof Error
//                         ? err.message
//                         : "Failed to load products"
//                 );
//             } finally {
//                 setLoading(false);
//             }
//         }

//         loadProducts();
//     }, []);

//     const handleAddToCart = async (product: Product) => {
//         try {
//             setAddingProduct(product.id);

//             await addToCart(
//                 {
//                     id: product.id,
//                     name: product.name,
//                     price: Number(product.price),
//                     stock: product.stock,
//                     image: product.image,
//                     description: product.description,
//                 },
//                 1
//             );

//             alert("Product added to cart!");
//         } catch (err) {
//             alert(
//                 err instanceof Error
//                     ? err.message
//                     : "Could not add product to cart"
//             );
//         } finally {
//             setAddingProduct(null);
//         }
//     };

//     if (loading) {
//         return (
//             <div className="py-20 text-center">
//                 Loading products...
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="py-20 text-center text-red-600">
//                 {error}
//             </div>
//         );
//     }

//     return (
//         <main className="mx-auto max-w-7xl px-4 py-10">
//             <h1 className="mb-8 text-3xl font-bold">
//                 Our Products
//             </h1>

//             {products.length === 0 ? (
//                 <p className="text-gray-500">
//                     No products available.
//                 </p>
//             ) : (
//                 <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
//                     {products.map((product) => (
//                         <div
//                             key={product.id}
//                             className="overflow-hidden rounded-xl border bg-white shadow-sm"
//                         >
//                             {product.image ? (
//                                 <img
//                                     src={product.image}
//                                     alt={product.name}
//                                     className="h-52 w-full object-cover"
//                                 />
//                             ) : (
//                                 <div className="flex h-52 items-center justify-center bg-gray-100 text-gray-500">
//                                     No image
//                                 </div>
//                             )}

//                             <div className="p-4">
//                                 <h2 className="text-lg font-semibold">
//                                     {product.name}
//                                 </h2>

//                                 <p className="mt-2 line-clamp-2 text-sm text-gray-500">
//                                     {product.description || "No description available"}
//                                 </p>

//                                 <p className="mt-3 text-lg font-bold">
//                                     Rs. {Number(product.price).toLocaleString()}
//                                 </p>

//                                 <p className="mt-1 text-sm text-gray-500">
//                                     {product.stock > 0
//                                         ? `${product.stock} available`
//                                         : "Out of stock"}
//                                 </p>

//                                 {!isAdmin && (
//                                     <button
//                                         onClick={() => handleAddToCart(product)}
//                                         disabled={
//                                             product.stock <= 0 ||
//                                             addingProduct === product.id
//                                         }
//                                         className="mt-4 w-full rounded-lg bg-black px-4 py-2 text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
//                                     >
//                                         {addingProduct === product.id
//                                             ? "Adding..."
//                                             : product.stock <= 0
//                                                 ? "Out of Stock"
//                                                 : "Add to Cart"}
//                                     </button>
//                                 )}

//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             )}
//         </main>
//     );
// }

import ProductCatalog from "@/components/productCatalog";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Products | ShopEase",
    description: "Browse our full collection of products.",
};

export default function ProductsPage() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
            <ProductCatalog headingLevel="h1" subtitle="Browse our full collection" />
        </main>
    );
}