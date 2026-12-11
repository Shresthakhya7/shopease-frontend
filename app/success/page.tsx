
import { Suspense } from "react";
import SuccessContent from "./successContent";
import PaymentLoading from "@/components/paymentLoading";

export default function SuccessPage() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <SuccessContent />
    </Suspense>
  );
}
