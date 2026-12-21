import ProtectedRoute from "@/components/protectedRoute";
import DeliveryDashboard from "./components/deliveryDashboard";

export default function DeliveryPage() {
  return (
    <ProtectedRoute requiredRole="DELIVERY">
      <DeliveryDashboard />
    </ProtectedRoute>
  );
}
