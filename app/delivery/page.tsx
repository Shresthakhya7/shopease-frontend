// "use client";

// import { useCallback, useEffect, useState } from "react";

// import ProtectedRoute from "@/components/protectedRoute";
// import { useAuth } from "@/context/authContext";
// import { apiRequest } from "@/lib/api";

// import {
//     Truck,
//     MapPin,
//     Package,
//     RefreshCw,
//     Clock,
//     CheckCircle,
// } from "lucide-react";

// type AvailableJob = {
//     id: string;
//     address: string;
//     city: string;
//     status: string;
//     createdAt: string;
//     _count: {
//         orders: number;
//     };
// };

// type DeliveryStatus =
//     | "ACCEPTED"
//     | "PICKED_UP"
//     | "OUT_FOR_DELIVERY"
//     | "DELIVERED";

// type PaymentMethod = "ESEWA" | "CASH_ON_DELIVERY";

// type PaymentStatus =
//     | "PENDING"
//     | "COMPLETE"
//     | "FAILED"
//     | "REFUNDED";

// type MyDeliveryJob = {
//     id: string;
//     fullName: string;
//     phone: string;
//     address: string;
//     city: string;
//     status: DeliveryStatus;
//     acceptedAt: string | null;
//     cashCollectedAt: string | null;
//     cashVerifiedAt: string | null;
//     customer: {
//         id: string;
//         name: string;
//     };
//     orders: {
//         id: string;
//         totalAmount: number;
//         status: string;
//         payment: {
//             method: PaymentMethod;
//             status: PaymentStatus;
//         } | null;
//         items: {
//             quantity: number;
//             product: {
//                 name: string;
//             };
//         }[];
//     }[];
// };

// export default function DeliveryPage() {
//     return (
//         <ProtectedRoute requiredRole="DELIVERY">
//             <DeliveryDashboard />
//         </ProtectedRoute>
//     );
// }

// function DeliveryDashboard() {
//     const { user } = useAuth();

//     const [jobs, setJobs] = useState<AvailableJob[]>([]);
//     const [myJobs, setMyJobs] = useState<MyDeliveryJob[]>([]);

//     const [loading, setLoading] = useState(true);
//     const [myJobsLoading, setMyJobsLoading] = useState(true);
//     const [refreshing, setRefreshing] = useState(false);

//     const [acceptingJobId, setAcceptingJobId] = useState<string | null>(null);
//     const [updatingJobId, setUpdatingJobId] = useState<string | null>(null);

//     const [error, setError] = useState("");
//     const [success, setSuccess] = useState("");

//     // Fetch my delivery jobs.
//     const fetchMyJobs = useCallback(async () => {
//         try {
//             const data = await apiRequest<{
//                 jobs: MyDeliveryJob[];
//             }>("/delivery/my-jobs");

//             setMyJobs(data.jobs || []);
//         } catch (error) {
//             console.error("Failed to fetch my delivery jobs:", error);
//         } finally {
//             setMyJobsLoading(false);
//         }
//     }, []);

//     // Fetch available delivery jobs.
//     const fetchAvailableJobs = useCallback(async () => {
//         try {
//             setError("");

//             const data = await apiRequest<{
//                 jobs: AvailableJob[];
//             }>("/delivery/available");

//             setJobs(data.jobs || []);
//         } catch (error) {
//             setError(
//                 error instanceof Error
//                     ? error.message
//                     : "Failed to fetch available jobs"
//             );
//         } finally {
//             setLoading(false);
//             setRefreshing(false);
//         }
//     }, []);

//     useEffect(() => {
//         fetchAvailableJobs();
//         fetchMyJobs();
//     }, [fetchAvailableJobs, fetchMyJobs]);

//     // Refresh both available and assigned jobs.
//     const handleRefresh = async () => {
//         setRefreshing(true);
//         setError("");

//         await Promise.all([
//             fetchAvailableJobs(),
//             fetchMyJobs(),
//         ]);
//     };

//     // Accept a delivery job.
//     const handleAcceptJob = async (jobId: string) => {
//         if (acceptingJobId || updatingJobId) return;

//         try {
//             setAcceptingJobId(jobId);
//             setError("");
//             setSuccess("");

//             await apiRequest(`/delivery/${jobId}/accept`, {
//                 method: "POST",
//             });

//             setSuccess("Delivery job accepted successfully!");

//             await Promise.all([
//                 fetchAvailableJobs(),
//                 fetchMyJobs(),
//             ]);
//         } catch (error) {
//             setError(
//                 error instanceof Error
//                     ? error.message
//                     : "Failed to accept delivery job"
//             );

//             await Promise.all([
//                 fetchAvailableJobs(),
//                 fetchMyJobs(),
//             ]);
//         } finally {
//             setAcceptingJobId(null);
//         }
//     };

//     // Update delivery job status.
//     // COD cash confirmation is sent together with the DELIVERED status.
//     const handleUpdateStatus = async (
//         jobId: string,
//         status: "PICKED_UP" | "OUT_FOR_DELIVERY" | "DELIVERED",
//         hasPendingCodOrders: boolean
//     ) => {
//         if (updatingJobId) return;

//         let cashCollected = false;

//         // Ask for confirmation only when completing a job
//         // that contains pending Cash on Delivery payments.
//         if (status === "DELIVERED" && hasPendingCodOrders) {
//             const confirmed = window.confirm(
//                 "Please confirm: Have you handed over the order and collected the COD cash from the customer?"
//             );

//             if (!confirmed) return;

//             cashCollected = true;
//         }

//         try {
//             setUpdatingJobId(jobId);
//             setError("");
//             setSuccess("");

//             const response = await apiRequest<{
//                 message?: string;
//             }>(`/delivery/${jobId}/status`, {
//                 method: "PATCH",
//                 body: JSON.stringify({
//                     status,
//                     cashCollected,
//                 }),
//             });

//             setSuccess(
//                 response.message ||
//                 `Job status updated to ${status.replaceAll("_", " ")}.`
//             );

//             await fetchMyJobs();
//         } catch (error) {
//             setError(
//                 error instanceof Error
//                     ? error.message
//                     : "Failed to update delivery status"
//             );
//         } finally {
//             setUpdatingJobId(null);
//         }
//     };

//     return (
//         <div className="min-h-screen bg-gray-50">
//             <div className="mx-auto max-w-7xl px-6 py-10">

//                 {/* Dashboard Header */}
//                 <div className="mb-8">
//                     <div className="flex items-center gap-3">
//                         <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
//                             <Truck size={28} />
//                         </div>

//                         <div>
//                             <h1 className="text-3xl font-bold text-gray-900">
//                                 Delivery Dashboard
//                             </h1>

//                             <p className="mt-1 text-gray-500">
//                                 Welcome, {user?.name || "Delivery Personnel"}.
//                             </p>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Summary Cards */}
//                 <div className="mb-8 grid gap-6 sm:grid-cols-2">
//                     <DashboardCard
//                         title="Available Jobs"
//                         value={String(jobs.length)}
//                         icon={<Package size={24} />}
//                     />

//                     <DashboardCard
//                         title="My Active Jobs"
//                         value={String(
//                             myJobs.filter(
//                                 (job) => job.status !== "DELIVERED"
//                             ).length
//                         )}
//                         icon={<Truck size={24} />}
//                     />
//                 </div>

//                 {/* Messages */}
//                 {success && (
//                     <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700">
//                         <CheckCircle size={18} />
//                         {success}
//                     </div>
//                 )}

//                 {error && (
//                     <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
//                         {error}
//                     </div>
//                 )}

//                 {/* Available Jobs Section */}
//                 <div className="rounded-xl border bg-white p-6 shadow-sm">
//                     <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
//                         <div>
//                             <h2 className="text-xl font-semibold text-gray-900">
//                                 Available Delivery Jobs
//                             </h2>

//                             <p className="mt-1 text-sm text-gray-500">
//                                 Browse and accept available delivery jobs.
//                             </p>
//                         </div>

//                         <button
//                             onClick={handleRefresh}
//                             disabled={refreshing}
//                             className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
//                         >
//                             <RefreshCw
//                                 size={17}
//                                 className={refreshing ? "animate-spin" : ""}
//                             />

//                             {refreshing ? "Refreshing..." : "Refresh"}
//                         </button>
//                     </div>

//                     {loading ? (
//                         <div className="py-12 text-center text-gray-500">
//                             Loading available delivery jobs...
//                         </div>
//                     ) : jobs.length === 0 ? (
//                         <div className="rounded-xl border border-dashed py-12 text-center">
//                             <Truck
//                                 size={42}
//                                 className="mx-auto text-gray-400"
//                             />

//                             <h3 className="mt-4 font-semibold text-gray-800">
//                                 No Available Jobs
//                             </h3>

//                             <p className="mt-2 text-sm text-gray-500">
//                                 There are currently no delivery jobs available.
//                             </p>
//                         </div>
//                     ) : (
//                         <div className="grid gap-5 md:grid-cols-2">
//                             {jobs.map((job) => (
//                                 <div
//                                     key={job.id}
//                                     className="rounded-xl border p-5 transition hover:shadow-md"
//                                 >
//                                     <div className="mb-4 flex items-start justify-between">
//                                         <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
//                                             <Package size={22} />
//                                         </div>

//                                         <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
//                                             Available
//                                         </span>
//                                     </div>

//                                     <h3 className="text-lg font-semibold text-gray-900">
//                                         Delivery Job #{job.id.slice(-8)}
//                                     </h3>

//                                     <div className="mt-4 space-y-3 text-sm text-gray-600">
//                                         <div className="flex items-center gap-2">
//                                             <MapPin size={17} className="text-gray-400" />
//                                             <span>Delivery Address: {job.address}, {job.city}</span>
//                                         </div>

//                                         <div className="flex items-center gap-2">
//                                             <Package size={17} className="text-gray-400" />
//                                             <span>
//                                                 {job._count.orders}{" "}
//                                                 {job._count.orders === 1 ? "Order" : "Orders"}
//                                             </span>
//                                         </div>

//                                         <div className="flex items-center gap-2">
//                                             <Clock size={17} className="text-gray-400" />
//                                             <span>
//                                                 Created:{" "}
//                                                 {new Date(job.createdAt).toLocaleDateString()}
//                                             </span>
//                                         </div>
//                                     </div>

//                                     <button
//                                         onClick={() => handleAcceptJob(job.id)}
//                                         disabled={
//                                             acceptingJobId !== null ||
//                                             updatingJobId !== null
//                                         }
//                                         className="mt-6 w-full rounded-lg bg-blue-600 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
//                                     >
//                                         {acceptingJobId === job.id
//                                             ? "Accepting..."
//                                             : "Accept Delivery Job"}
//                                     </button>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>

//                 {/* My Delivery Jobs */}
//                 <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
//                     <div className="mb-6">
//                         <h2 className="text-xl font-semibold text-gray-900">
//                             My Delivery Jobs
//                         </h2>

//                         <p className="mt-1 text-sm text-gray-500">
//                             Manage your accepted delivery jobs and view COD collection status.
//                         </p>
//                     </div>

//                     {myJobsLoading ? (
//                         <p className="py-8 text-center text-gray-500">
//                             Loading your delivery jobs...
//                         </p>
//                     ) : myJobs.length === 0 ? (
//                         <div className="rounded-xl border border-dashed py-10 text-center">
//                             <Truck
//                                 size={40}
//                                 className="mx-auto text-gray-400"
//                             />

//                             <h3 className="mt-3 font-semibold text-gray-800">
//                                 No Accepted Jobs
//                             </h3>

//                             <p className="mt-2 text-sm text-gray-500">
//                                 Accept an available job to see it here.
//                             </p>
//                         </div>
//                     ) : (
//                         <div className="grid gap-5 md:grid-cols-2">
//                             {myJobs.map((job) => {
//                                 const hasCodOrders = job.orders.some(
//                                     (order) =>
//                                         order.payment?.method === "CASH_ON_DELIVERY"
//                                 );

//                                 const hasPendingCodOrders = job.orders.some(
//                                     (order) =>
//                                         order.payment?.method === "CASH_ON_DELIVERY" &&
//                                         order.payment.status === "PENDING"
//                                 );

//                                 const nextStatus =
//                                     job.status === "ACCEPTED"
//                                         ? "PICKED_UP"
//                                         : job.status === "PICKED_UP"
//                                             ? "OUT_FOR_DELIVERY"
//                                             : job.status === "OUT_FOR_DELIVERY"
//                                                 ? "DELIVERED"
//                                                 : null;

//                                 const nextAction =
//                                     job.status === "ACCEPTED"
//                                         ? "Mark as Picked Up"
//                                         : job.status === "PICKED_UP"
//                                             ? "Start Delivery"
//                                             : job.status === "OUT_FOR_DELIVERY"
//                                                 ? "Mark as Delivered"
//                                                 : null;

//                                 return (
//                                     <div
//                                         key={job.id}
//                                         className="rounded-xl border p-5"
//                                     >
//                                         {/* Job Header */}
//                                         <div className="mb-4 flex items-center justify-between gap-3">
//                                             <h3 className="font-semibold text-gray-900">
//                                                 Job #{job.id.slice(-8)}
//                                             </h3>

//                                             <span
//                                                 className={`rounded-full px-3 py-1 text-xs font-medium ${
//                                                     job.status === "DELIVERED"
//                                                         ? "bg-green-100 text-green-700"
//                                                         : "bg-blue-100 text-blue-700"
//                                                 }`}
//                                             >
//                                                 {job.status.replaceAll("_", " ")}
//                                             </span>
//                                         </div>

//                                         {/* Customer Details */}
//                                         <div className="space-y-3 text-sm text-gray-600">
//                                             <div>
//                                                 <p className="font-medium text-gray-900">
//                                                     Customer
//                                                 </p>
//                                                 <p>{job.fullName}</p>
//                                             </div>

//                                             <div>
//                                                 <p className="font-medium text-gray-900">
//                                                     Phone
//                                                 </p>
//                                                 <p>{job.phone}</p>
//                                             </div>

//                                             <div>
//                                                 <p className="font-medium text-gray-900">
//                                                     Delivery Address
//                                                 </p>
//                                                 <p>
//                                                     {job.address}, {job.city}
//                                                 </p>
//                                             </div>

//                                             <div>
//                                                 <p className="font-medium text-gray-900">
//                                                     Total Orders
//                                                 </p>
//                                                 <p>{job.orders.length}</p>
//                                             </div>
//                                         </div>

//                                         {/* Order Details */}
//                                         <div className="mt-5 border-t pt-4">
//                                             <h4 className="mb-3 font-semibold text-gray-900">
//                                                 Order Details
//                                             </h4>

//                                             {job.orders.map((order) => (
//                                                 <div
//                                                     key={order.id}
//                                                     className="mb-3 rounded-lg bg-gray-50 p-3"
//                                                 >
//                                                     <div className="flex justify-between gap-3 text-sm">
//                                                         <span className="font-medium">
//                                                             Order #{order.id.slice(-8)}
//                                                         </span>

//                                                         <span>
//                                                             Rs.{" "}
//                                                             {Number(order.totalAmount).toLocaleString()}
//                                                         </span>
//                                                     </div>

//                                                     <p className="mt-1 text-xs text-gray-500">
//                                                         Payment:{" "}
//                                                         {order.payment?.method === "CASH_ON_DELIVERY"
//                                                             ? "Cash on Delivery"
//                                                             : order.payment?.method || "N/A"}
//                                                     </p>

//                                                     <p className="mt-1 text-xs text-gray-500">
//                                                         Payment Status:{" "}
//                                                         {order.payment?.status || "N/A"}
//                                                     </p>

//                                                     <div className="mt-2 space-y-1">
//                                                         {order.items.map((item, index) => (
//                                                             <p
//                                                                 key={index}
//                                                                 className="text-sm text-gray-600"
//                                                             >
//                                                                 {item.product.name} × {item.quantity}
//                                                             </p>
//                                                         ))}
//                                                     </div>
//                                                 </div>
//                                             ))}
//                                         </div>

//                                         {/* Delivery Status Actions */}
//                                         {nextStatus && nextAction && (
//                                             <button
//                                                 onClick={() =>
//                                                     handleUpdateStatus(
//                                                         job.id,
//                                                         nextStatus,
//                                                         hasPendingCodOrders
//                                                     )
//                                                 }
//                                                 disabled={updatingJobId !== null}
//                                                 className="mt-5 w-full rounded-lg bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
//                                             >
//                                                 {updatingJobId === job.id
//                                                     ? "Updating..."
//                                                     : nextAction}
//                                             </button>
//                                         )}

//                                         {/* COD Cash Collection Status */}
//                                         {job.status === "DELIVERED" && hasCodOrders && (
//                                             <div className="mt-5 rounded-lg border bg-gray-50 p-4">
//                                                 <h4 className="font-semibold text-gray-900">
//                                                     COD Cash Collection
//                                                 </h4>

//                                                 {job.cashCollectedAt ? (
//                                                     <div className="mt-3 space-y-2 text-sm">
//                                                         <p className="flex items-center gap-2 font-medium text-green-700">
//                                                             <CheckCircle size={17} />
//                                                             Cash collection confirmed
//                                                         </p>

//                                                         <p className="text-gray-600">
//                                                             Collected at:{" "}
//                                                             {new Date(
//                                                                 job.cashCollectedAt
//                                                             ).toLocaleString()}
//                                                         </p>

//                                                         <p className="text-gray-600">
//                                                             Admin verification:{" "}
//                                                             <span
//                                                                 className={
//                                                                     job.cashVerifiedAt
//                                                                         ? "font-medium text-green-700"
//                                                                         : "font-medium text-amber-600"
//                                                                 }
//                                                             >
//                                                                 {job.cashVerifiedAt
//                                                                     ? "Verified"
//                                                                     : "Awaiting verification"}
//                                                             </span>
//                                                         </p>

//                                                         {job.cashVerifiedAt && (
//                                                             <p className="text-gray-600">
//                                                                 Verified at:{" "}
//                                                                 {new Date(
//                                                                     job.cashVerifiedAt
//                                                                 ).toLocaleString()}
//                                                             </p>
//                                                         )}
//                                                     </div>
//                                                 ) : (
//                                                     <p className="mt-2 text-sm text-amber-700">
//                                                         No cash collection confirmation is recorded for this job. Please contact the administrator to resolve this.
//                                                     </p>
//                                                 )}
//                                             </div>
//                                         )}

//                                         {/* Delivered without COD */}
//                                         {job.status === "DELIVERED" && !hasCodOrders && (
//                                             <div className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
//                                                 <div className="flex items-center gap-2 font-medium">
//                                                     <CheckCircle size={18} />
//                                                     Delivery completed.
//                                                 </div>

//                                                 <p className="mt-1">
//                                                     No COD cash collection was required for this job.
//                                                 </p>
//                                             </div>
//                                         )}
//                                     </div>
//                                 );
//                             })}
//                         </div>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// }

// // Dashboard summary card
// function DashboardCard({
//     title,
//     value,
//     icon,
// }: {
//     title: string;
//     value: string;
//     icon: React.ReactNode;
// }) {
//     return (
//         <div className="rounded-xl border bg-white p-5 shadow-sm">
//             <div className="flex items-center justify-between">
//                 <p className="text-sm font-medium text-gray-500">
//                     {title}
//                 </p>

//                 <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
//                     {icon}
//                 </div>
//             </div>

//             <h3 className="mt-4 text-2xl font-bold text-gray-900">
//                 {value}
//             </h3>
//         </div>
//     );
// }

import DeliveryDashboard from "./components/deliveryDashboard";
import ProtectedRoute from "@/components/protectedRoute";

export default function DeliveryPage() {
  return (
    <ProtectedRoute requiredRole="DELIVERY">
      <DeliveryDashboard />
    </ProtectedRoute>
  );
}