"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

export default function PayNowButton({
  requestId,
  label = "Pay Now",
  className = "btn btn-success",
}) {
  const [loading, setLoading] = useState(false);

  async function handlePay() {
    setLoading(true);

    try {
      // The server creates the payment page and sends us its address
      const data = await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ requestId }),
      });

      window.location.href = data.url;
    } catch (error) {
      toast.error(error.message);
      setLoading(false);
    }
  }

  return (
    <button onClick={handlePay} disabled={loading} className={className}>
      {loading ? "Opening payment page..." : label}
    </button>
  );
}