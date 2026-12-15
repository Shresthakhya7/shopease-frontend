
// "use client";

// import Link from "next/link";
// import { XCircle, ShoppingCart, RefreshCcw } from "lucide-react";
// import { useSearchParams } from "next/navigation";

// export default function FailurePage() {
//     const searchParams = useSearchParams();

//     const reason = searchParams.get("reason");

//     return (
//         <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
//             <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm border p-8 text-center">

//                 <XCircle
//                     size={68}
//                     className="mx-auto text-red-500 mb-5"
//                 />

//                 <h1 className="text-2xl font-bold text-gray-900">
//                     Payment Failed!
//                 </h1>

//                 <p className="text-gray-600 mt-3">
//                     Your payment could not be completed or verified.
//                     Please try again.
//                 </p>

//                 {reason && (
//                     <div className="mt-5 rounded-lg bg-red-50 border border-red-100 p-3">
//                         <p className="text-sm text-red-600 break-words">
//                             {reason}
//                         </p>
//                     </div>
//                 )}

//                 <div className="mt-8 flex flex-col sm:flex-row gap-3">

//                     <Link
//                         href="/checkout"
//                         className="flex-1 inline-flex items-center justify-center gap-2 bg-black text-white rounded-lg py-3 px-5 hover:bg-gray-800"
//                     >
//                         <RefreshCcw size={18} />
//                         Try Again
//                     </Link>

//                     <Link
//                         href="/cart"
//                         className="flex-1 inline-flex items-center justify-center gap-2 border rounded-lg py-3 px-5 hover:bg-gray-50"
//                     >
//                         <ShoppingCart size={18} />
//                         View Cart
//                     </Link>

//                 </div>

//                 <Link
//                     href="/"
//                     className="inline-block text-sm text-gray-500 mt-6 hover:text-black"
//                 >
//                     Back to Home
//                 </Link>

//             </div>
//         </main>
//     );
// }

export default function FailurePage() {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600">
            Payment Failed
          </h1>
          <p className="mt-3 text-gray-600">
            Your payment could not be completed.
          </p>
        </div>
      </main>
    );
  }