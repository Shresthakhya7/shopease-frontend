
// "use client";

// import Link from "next/link";
// import {
//     CheckCircle,
//     Package,
//     ShoppingBag,
// } from "lucide-react";

// import { useCart } from "@/context/cartContext";
// import { useRouter, useSearchParams } from "next/navigation";

// import {
//     useEffect,
//     useRef,
//     useState,
// } from "react";

// import PaymentLoading from "@/components/paymentLoading";

// type CartItem = {
//     id: number;
//     name: string;
//     price: number;
//     image: string;
//     description: string;
//     quantity: number;
// };

// type Order = {
//     id: string;
//     transactionId: string;
//     items: CartItem[];
//     total: number;
//     date: string;
//     status: "Paid";
// };

// type EsewaResponse = {
//     transaction_code?: string;
//     transaction_uuid: string;
//     total_amount: string | number;
//     product_code: string;
//     status: string;
// };

// function decodeEsewaResponse(data: string): EsewaResponse {
//     const normalized = data
//         .replace(/-/g, "+")
//         .replace(/_/g, "/");

//     const padded = normalized.padEnd(
//         Math.ceil(normalized.length / 4) * 4,
//         "="
//     );

//     const binary = atob(padded);

//     const bytes = Uint8Array.from(
//         binary,
//         (char) => char.charCodeAt(0)
//     );

//     const decoded = new TextDecoder().decode(bytes);

//     return JSON.parse(decoded) as EsewaResponse;
// }

// function parseAmount(value: string | number): number {
//     return Number(
//         String(value).replace(/,/g, "").trim()
//     );
// }

// export default function SuccessPage() {
//     const { isReady, placeOrder } = useCart();

//     const router = useRouter();
//     const searchParams = useSearchParams();

//     const dataQuery = searchParams.get("data");

//     const started = useRef(false);

//     const [loading, setLoading] = useState(true);
//     const [order, setOrder] = useState<Order | null>(null);
//     const [error, setError] = useState("");

//     useEffect(() => {
//         if (!isReady || started.current) return;

//         started.current = true;

//         const verifyPayment = async () => {
//             try {
//                 if (!dataQuery) {
//                     throw new Error(
//                         "Payment response data is missing."
//                     );
//                 }

//                 // Decode eSewa response.
//                 const paymentData =
//                     decodeEsewaResponse(dataQuery);

//                 const {
//                     transaction_uuid,
//                     total_amount,
//                     product_code,
//                     status,
//                 } = paymentData;

//                 // Validate response.
//                 if (
//                     !transaction_uuid ||
//                     !total_amount ||
//                     !product_code
//                 ) {
//                     throw new Error(
//                         "Invalid payment response."
//                     );
//                 }

//                 if (status !== "COMPLETE") {
//                     throw new Error(
//                         "Payment was not completed."
//                     );
//                 }

//                 if (product_code !== "EPAYTEST") {
//                     throw new Error(
//                         "Invalid merchant product code."
//                     );
//                 }

//                 // Retrieve pending order.
//                 const pendingData =
//                     localStorage.getItem("pending-order");

//                 if (!pendingData) {
//                     throw new Error(
//                         "Pending order not found."
//                     );
//                 }

//                 const pending = JSON.parse(pendingData) as {
//                     transaction_uuid: string;
//                     items: CartItem[];
//                     total: number;
//                 };

//                 // Validate pending order.
//                 if (
//                     pending.transaction_uuid !== transaction_uuid
//                 ) {
//                     throw new Error(
//                         "Transaction UUID does not match."
//                     );
//                 }

//                 if (
//                     !Array.isArray(pending.items) ||
//                     pending.items.length === 0
//                 ) {
//                     throw new Error("Invalid order items.");
//                 }

//                 const paymentAmount =
//                     parseAmount(total_amount);

//                 const pendingAmount =
//                     Number(pending.total);

//                 if (
//                     !Number.isFinite(paymentAmount) ||
//                     !Number.isFinite(pendingAmount) ||
//                     Math.abs(paymentAmount - pendingAmount) >= 0.01
//                 ) {
//                     throw new Error(
//                         "Payment amount does not match."
//                     );
//                 }

//                 // Verify payment with Express backend.
//                 const response = await fetch(
//                     "http://localhost:5000/verify",
//                     {
//                         method: "POST",
//                         headers: {
//                             "Content-Type": "application/json",
//                         },
//                         body: JSON.stringify({
//                             total_amount: pendingAmount.toFixed(2),
//                             transaction_uuid,
//                             product_code,
//                         }),
//                     }
//                 );

//                 const verification = await response.json();

//                 if (!response.ok || !verification.success) {
//                     throw new Error(
//                         verification.message ||
//                         "Payment verification failed."
//                     );
//                 }

//                 // Confirm backend result.
//                 if (
//                     verification.result?.status !== "COMPLETE" ||
//                     String(
//                         verification.result?.transaction_uuid
//                     ) !== transaction_uuid ||
//                     String(
//                         verification.result?.product_code
//                     ) !== product_code ||
//                     Math.abs(
//                         parseAmount(
//                             verification.result?.total_amount
//                         ) - pendingAmount
//                     ) >= 0.01
//                 ) {
//                     throw new Error(
//                         "eSewa transaction verification failed."
//                     );
//                 }

//                 // Create order after verified payment.
//                 const orderId = placeOrder(
//                     pending.items,
//                     pendingAmount,
//                     transaction_uuid
//                 );

//                 if (!orderId) {
//                     throw new Error(
//                         "Could not create your order."
//                     );
//                 }

//                 const completedOrder: Order = {
//                     id: orderId,
//                     transactionId: transaction_uuid,
//                     items: pending.items,
//                     total: pendingAmount,
//                     date: new Date().toISOString(),
//                     status: "Paid",
//                 };

//                 setOrder(completedOrder);

//                 localStorage.removeItem("pending-order");

//             } catch (err) {
//                 console.error(
//                     "Payment verification error:",
//                     err
//                 );

//                 const message =
//                     err instanceof Error
//                         ? err.message
//                         : "Payment verification failed.";

//                 setError(message);

//                 router.replace(
//                     `/failure?reason=${encodeURIComponent(message)}`
//                 );

//             } finally {
//                 setLoading(false);
//             }
//         };

//         verifyPayment();

//     }, [
//         isReady,
//         dataQuery,
//         placeOrder,
//         router,
//     ]);

//     if (loading || !isReady) {
//         return <PaymentLoading />;
//     }

//     if (error || !order) {
//         return <PaymentLoading />;
//     }

//     return (
//         <main className="min-h-screen bg-gray-50 px-4 py-12">
//             <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 text-center shadow-sm">

//                 <CheckCircle
//                     className="mx-auto mb-4 text-green-500"
//                     size={64}
//                 />

//                 <h1 className="text-2xl font-bold text-gray-900">
//                     Payment Successful!
//                 </h1>

//                 <p className="mt-2 text-gray-600">
//                     Your payment has been verified and your
//                     order has been placed.
//                 </p>

//                 <div className="mt-8 rounded-lg border p-5 text-left">

//                     <h2 className="mb-4 flex items-center gap-2 font-semibold">
//                         <Package size={20} />
//                         Order Details
//                     </h2>

//                     <div className="space-y-3 text-sm text-gray-600">

//                         <p>
//                             Order ID:{" "}
//                             <span className="font-medium text-gray-900 break-all">
//                                 {order.id}
//                             </span>
//                         </p>

//                         <p>
//                             Transaction ID:{" "}
//                             <span className="font-medium text-gray-900 break-all">
//                                 {order.transactionId}
//                             </span>
//                         </p>

//                         <p>
//                             Date:{" "}
//                             <span className="font-medium text-gray-900">
//                                 {new Date(order.date).toLocaleString()}
//                             </span>
//                         </p>

//                         <p>
//                             Total:{" "}
//                             <span className="font-semibold text-gray-900">
//                                 Rs. {order.total.toLocaleString()}
//                             </span>
//                         </p>

//                         <p>
//                             Status:{" "}
//                             <span className="font-semibold text-green-600">
//                                 {order.status}
//                             </span>
//                         </p>

//                     </div>

//                     <div className="mt-5 border-t pt-4">

//                         <h3 className="mb-3 font-medium text-gray-900">
//                             Purchased Items
//                         </h3>

//                         {order.items.map((item) => (
//                             <div
//                                 key={item.id}
//                                 className="flex justify-between gap-4 py-2 text-sm"
//                             >
//                                 <span className="text-gray-600">
//                                     {item.name} × {item.quantity}
//                                 </span>

//                                 <span className="font-medium text-gray-900">
//                                     Rs. {(
//                                         item.price * item.quantity
//                                     ).toLocaleString()}
//                                 </span>
//                             </div>
//                         ))}

//                     </div>
//                 </div>

//                 <Link
//                     href="/"
//                     className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-white hover:bg-gray-800 transition"
//                 >
//                     <ShoppingBag size={18} />
//                     Continue Shopping
//                 </Link>

//             </div>
//         </main>
//     );
// }

export default function SuccessPage() {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-green-600">
            Payment Successful
          </h1>
          <p className="mt-3 text-gray-600">
            Your payment was successful.
          </p>
        </div>
      </main>
    );
  }
