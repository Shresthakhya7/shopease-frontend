
// "use client";

// import { useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useAuth } from "@/context/authContext";
// import Image from "next/image";
// import { ShoppingCart, Check } from "lucide-react";
// import { useEffect as useReactEffect, useState } from "react";
// import { useCart } from "@/context/cartContext";
// import { getProducts, Product } from "@/lib/productApi";

// export default function Home() {
//   const { user, loading } = useAuth();
//   const router = useRouter();

//   useEffect(() => {
//     if (loading || !user) return;

//     if (user.role === "ADMIN") {
//       router.replace("/admin");
//     } else if (user.role === "DELIVERY") {
//       router.replace("/delivery");
//     }
//   }, [user, loading, router]);

//   if (loading) {
//     return <p className="p-10 text-center">Loading...</p>;
//   }

//   if (user?.role === "ADMIN" || user?.role === "DELIVERY") {
//     return null;
//   }

//   return <CustomerHome />;
// }

// function CustomerHome() {
//   const { addToCart } = useCart();

//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [added, setAdded] = useState<string | null>(null);

//   useEffect(() => {
//     async function loadProducts() {
//       try {
//         const data = await getProducts();
//         setProducts(data);
//       } catch (err) {
//         setError(
//           err instanceof Error
//             ? err.message
//             : "Failed to load products"
//         );
//       } finally {
//         setLoading(false);
//       }
//     }

//     loadProducts();
//   }, []);

//   const handleAdd = async (product: Product) => {
//     try {
//       await addToCart(
//         {
//           id: product.id,
//           name: product.name,
//           price: Number(product.price),
//           stock: product.stock,
//           image: product.image,
//           description: product.description,
//         },
//         1
//       );

//       setAdded(product.id);
//       setTimeout(() => setAdded(null), 1200);
//     } catch (err) {
//       alert(
//         err instanceof Error
//           ? err.message
//           : "Failed to add product"
//       );
//     }
//   };

//   return (
//     <main className="max-w-7xl mx-auto px-6 py-12">
//       <section className="bg-blue-50 rounded-3xl p-10 mb-12">
//         <p className="text-blue-600 font-semibold mb-3">
//           WELCOME TO SHOEASE
//         </p>

//         <h1 className="text-4xl md:text-5xl font-bold text-gray-900 max-w-xl">
//           Find products you love, at prices you'll love.
//         </h1>

//         <p className="text-gray-600 mt-4">
//           Discover our latest collection of products.
//         </p>
//       </section>

//       <div className="flex justify-between items-center mb-8">
//         <div>
//           <h2 className="text-3xl font-bold">Our Products</h2>
//           <p className="text-gray-500 mt-1">
//             Explore our latest collection
//           </p>
//         </div>

//         <span className="text-gray-500">
//           {products.length} Products
//         </span>
//       </div>

//       {loading ? (
//         <p className="py-10 text-center">Loading products...</p>
//       ) : error ? (
//         <p className="py-10 text-center text-red-600">{error}</p>
//       ) : products.length === 0 ? (
//         <p className="py-10 text-center text-gray-500">
//           No products available.
//         </p>
//       ) : (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
//           {products.map((product) => (
//             <div
//               key={product.id}
//               className="bg-white border rounded-2xl overflow-hidden hover:shadow-xl transition"
//             >
//               <div className="relative h-56 bg-gray-100">
//                 {product.image ? (
//                   <Image
//                     src={product.image}
//                     alt={product.name}
//                     fill
//                     unoptimized
//                     className="object-cover"
//                   />
//                 ) : (
//                   <div className="flex h-full items-center justify-center text-gray-400">
//                     No image
//                   </div>
//                 )}
//               </div>

//               <div className="p-5">
//                 <h3 className="font-bold text-lg">{product.name}</h3>

//                 <p className="text-gray-500 text-sm mt-2 min-h-10">
//                   {product.description || "No description available"}
//                 </p>

//                 <div className="flex items-center justify-between mt-5">
//                   <span className="font-bold text-xl">
//                     Rs. {Number(product.price).toLocaleString()}
//                   </span>

//                   <button
//                     onClick={() => handleAdd(product)}
//                     disabled={
//                       product.stock <= 0 || added === product.id
//                     }
//                     className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl disabled:opacity-50"
//                     aria-label={`Add ${product.name} to cart`}
//                   >
//                     {added === product.id ? (
//                       <Check size={20} />
//                     ) : (
//                       <ShoppingCart size={20} />
//                     )}
//                   </button>
//                 </div>

//                 {product.stock <= 0 && (
//                   <p className="mt-2 text-sm text-red-600">
//                     Out of stock
//                   </p>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </main>
//   );
// }
import type { Metadata } from "next";
import HomeGate from "./home/homeGate";

export const metadata: Metadata = {
  title: "ShopEase | Shop products you love",
  description: "Discover our latest collection of products at prices you'll love.",
};

export default function Page() {
  return <HomeGate />;
}

