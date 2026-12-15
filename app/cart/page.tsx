
// "use client";

// import Link from "next/link";
// import { useState } from "react";
// import {
//   ShoppingBag,
//   Trash2,
//   Plus,
//   Minus,
//   ArrowRight,
//   ShoppingCart,
// } from "lucide-react";
// import { useCart } from "@/context/cartContext";
// import ProtectedRoute from "@/components/protectedRoute";

// export default function CartPage() {
//   const {
//     cart,
//     total,
//     isReady,
//     updateQuantity,
//     removeFromCart,
//   } = useCart();

//   const [updatingItem, setUpdatingItem] = useState<string | null>(null);
//   const [removingItem, setRemovingItem] = useState<string | null>(null);

//   const totalItems = cart.reduce(
//     (sum, item) => sum + item.quantity,
//     0
//   );

//   const handleQuantityChange = async (
//     itemId: string,
//     quantity: number
//   ) => {
//     if (quantity < 1) return;

//     try {
//       setUpdatingItem(itemId);
//       await updateQuantity(itemId, quantity);
//     } catch (error) {
//       alert(
//         error instanceof Error
//           ? error.message
//           : "Unable to update quantity"
//       );
//     } finally {
//       setUpdatingItem(null);
//     }
//   };

//   const handleRemove = async (itemId: string) => {
//     try {
//       setRemovingItem(itemId);
//       await removeFromCart(itemId);
//     } catch (error) {
//       alert(
//         error instanceof Error
//           ? error.message
//           : "Unable to remove product"
//       );
//     } finally {
//       setRemovingItem(null);
//     }
//   };

//   if (!isReady) {
//     return (
//       <main className="flex min-h-[60vh] items-center justify-center">
//         <div className="text-center">
//           <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
//           <p className="text-gray-500">Loading your cart...</p>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <ProtectedRoute requiredRole="CUSTOMER">
//       <main className="min-h-screen bg-gray-50">
//         <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
//           {/* Header */}
//           <div className="mb-8">
//             <div className="flex items-center gap-3">
//               <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
//                 <ShoppingCart size={25} />
//               </div>

//               <div>
//                 <h1 className="text-3xl font-bold text-gray-900">
//                   Shopping Cart
//                 </h1>
//                 <p className="mt-1 text-sm text-gray-500">
//                   {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
//                 </p>
//               </div>
//             </div>
//           </div>

//           {cart.length === 0 ? (
//             <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
//               <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
//                 <ShoppingBag size={36} className="text-gray-400" />
//               </div>

//               <h2 className="text-2xl font-bold text-gray-900">
//                 Your cart is empty
//               </h2>

//               <p className="mx-auto mt-2 max-w-md text-gray-500">
//                 Looks like you haven't added anything yet.
//                 Explore our products and find something you love.
//               </p>

//               <Link
//                 href="/products"
//                 className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
//               >
//                 Start Shopping
//                 <ArrowRight size={18} />
//               </Link>
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
//               {/* Cart Items */}
//               <section className="space-y-4 lg:col-span-2">
//                 <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
//                   <h2 className="text-lg font-semibold text-gray-900">
//                     Cart Items ({cart.length})
//                   </h2>
//                 </div>

//                 {cart.map((item) => {
//                   const isUpdating = updatingItem === item.id;
//                   const isRemoving = removingItem === item.id;

//                   return (
//                     <div
//                       key={item.id}
//                       className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row"
//                     >
//                       {/* Product Image */}
//                       <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:w-36">
//                         {item.image ? (
//                           <img
//                             src={item.image}
//                             alt={item.name}
//                             className="h-full w-full object-cover"
//                           />
//                         ) : (
//                           <ShoppingBag
//                             size={36}
//                             className="text-gray-400"
//                           />
//                         )}
//                       </div>

//                       {/* Product Details */}
//                       <div className="flex flex-1 flex-col justify-between gap-4">
//                         <div>
//                           <h3 className="text-lg font-semibold text-gray-900">
//                             {item.name}
//                           </h3>

//                           {item.description && (
//                             <p className="mt-1 line-clamp-2 text-sm text-gray-500">
//                               {item.description}
//                             </p>
//                           )}

//                           <p className="mt-2 font-semibold text-blue-600">
//                             Rs. {item.price.toLocaleString()}
//                           </p>

//                           <p className="mt-1 text-xs text-gray-500">
//                             {item.stock} available
//                           </p>
//                         </div>

//                         <div className="flex flex-wrap items-center justify-between gap-4">
//                           {/* Quantity Controls */}
//                           <div className="flex items-center rounded-xl border border-gray-200">
//                             <button
//                               onClick={() =>
//                                 handleQuantityChange(
//                                   item.id,
//                                   item.quantity - 1
//                                 )
//                               }
//                               disabled={item.quantity <= 1 || isUpdating || isRemoving}
//                               className="rounded-l-xl p-2.5 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
//                               aria-label="Decrease quantity"
//                             >
//                               <Minus size={16} />
//                             </button>

//                             <span className="min-w-10 text-center text-sm font-semibold">
//                               {isUpdating ? "..." : item.quantity}
//                             </span>

//                             <button
//                               onClick={() =>
//                                 handleQuantityChange(
//                                   item.id,
//                                   item.quantity + 1
//                                 )
//                               }
//                               disabled={
//                                 item.quantity >= item.stock ||
//                                 isUpdating ||
//                                 isRemoving
//                               }
//                               className="rounded-r-xl p-2.5 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
//                               aria-label="Increase quantity"
//                             >
//                               <Plus size={16} />
//                             </button>
//                           </div>

//                           {/* Remove */}
//                           <button
//                             onClick={() => handleRemove(item.id)}
//                             disabled={isRemoving || isUpdating}
//                             className="inline-flex items-center gap-2 text-sm font-medium text-red-600 transition hover:text-red-700 disabled:opacity-50"
//                           >
//                             <Trash2 size={16} />
//                             {isRemoving ? "Removing..." : "Remove"}
//                           </button>
//                         </div>
//                       </div>

//                       {/* Item Total */}
//                       <div className="flex items-center justify-between border-t pt-4 sm:min-w-28 sm:flex-col sm:items-end sm:justify-start sm:border-t-0 sm:pt-1">
//                         <span className="text-sm text-gray-500 sm:hidden">
//                           Subtotal
//                         </span>

//                         <p className="text-lg font-bold text-gray-900">
//                           Rs.{" "}
//                           {(item.price * item.quantity).toLocaleString()}
//                         </p>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </section>

//               {/* Order Summary */}
//               <aside className="sticky top-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
//                 <h2 className="text-xl font-bold text-gray-900">
//                   Order Summary
//                 </h2>

//                 <div className="mt-6 space-y-4">
//                   <div className="flex justify-between text-gray-600">
//                     <span>Items</span>
//                     <span>{totalItems}</span>
//                   </div>

//                   <div className="flex justify-between text-gray-600">
//                     <span>Subtotal</span>
//                     <span>Rs. {total.toLocaleString()}</span>
//                   </div>

//                   <div className="flex justify-between text-gray-600">
//                     <span>Shipping</span>
//                     <span className="font-medium text-green-600">
//                       Calculated at checkout
//                     </span>
//                   </div>

//                   <div className="border-t pt-4">
//                     <div className="flex justify-between text-lg font-bold text-gray-900">
//                       <span>Total</span>
//                       <span>Rs. {total.toLocaleString()}</span>
//                     </div>
//                   </div>
//                 </div>

//                 <Link
//                   href="/checkout"
//                   className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700"
//                 >
//                   Proceed to Checkout
//                   <ArrowRight size={18} />
//                 </Link>

//                 <Link
//                   href="/products"
//                   className="mt-4 block text-center text-sm font-medium text-gray-600 transition hover:text-blue-600"
//                 >
//                   Continue Shopping
//                 </Link>

//                 <p className="mt-6 text-center text-xs text-gray-400">
//                   Your cart is saved to your account.
//                 </p>
//               </aside>
//             </div>
//           )}
//         </div>
//       </main>
//     </ProtectedRoute>
//   );
// }

import ProtectedRoute from "@/components/protectedRoute";
import CartView from "./components/cartView";

export default function CartPage() {
  return (
    <ProtectedRoute requiredRole="CUSTOMER">
      <CartView />
    </ProtectedRoute>
  );
}
