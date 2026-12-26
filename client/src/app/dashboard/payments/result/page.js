import { Suspense } from "react";
import PaymentResult from "@/components/PaymentResult";

export default function PaymentResultPage() {
  return (
    <div className="mx-auto max-w-xl">
      <Suspense fallback={<div className="skeleton h-64 w-full"></div>}>
        <PaymentResult />
      </Suspense>
    </div>
  );
}