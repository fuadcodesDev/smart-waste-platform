"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FaCircleCheck, FaCircleXmark, FaClock } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import { formatMoney, formatDateTime } from "@/lib/format";
import PayNowButton from "@/components/PayNowButton";

export default function PaymentResult() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tran_id");

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Changing this number loads the payment again
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function loadPayment() {
      setLoading(true);

      if (!tranId) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        // The real status comes from our own database, not from the address bar
        const data = await apiFetch(`/api/payments/verify?tran_id=${encodeURIComponent(tranId)}`);
        setPayment(data.payment);
      } catch (error) {
        setNotFound(true);
      }

      setLoading(false);
    }

    loadPayment();
  }, [tranId, reloadKey]);

  if (loading) {
    return <div className="skeleton h-64 w-full"></div>;
  }

  if (notFound) {
    return (
      <div className="card bg-base-100 shadow-md">
        <div className="card-body items-center text-center">
          <h1 className="text-2xl font-bold">Payment not found</h1>
          <p>We could not find this payment. Check your payment history.</p>
          <Link href="/dashboard/payments" className="btn btn-success mt-3">
            Payment history
          </Link>
        </div>
      </div>
    );
  }

  const requestLink = `/dashboard/requests/${payment.request}`;

  return (
    <div className="card bg-base-100 shadow-md">
      <div className="card-body items-center text-center">
        {payment.status === "PAID" && (
          <>
            <FaCircleCheck className="text-5xl text-success" />
            <h1 className="text-2xl font-bold">Payment successful</h1>
            <p>
              We received {formatMoney(payment.amount)} for request{" "}
              <b>{payment.requestNumber}</b>.
            </p>
            <div className="space-y-1 text-sm opacity-80">
              <p>Transaction ID: {payment.transactionId}</p>
              <p>Paid on: {formatDateTime(payment.paidAt)}</p>
            </div>
          </>
        )}

        {payment.status === "PENDING" && (
          <>
            <FaClock className="text-5xl text-warning" />
            <h1 className="text-2xl font-bold">Payment is being confirmed</h1>
            <p>We have not received the confirmation yet. This can take a moment.</p>
            <button onClick={() => setReloadKey(reloadKey + 1)} className="btn btn-outline">
              Check again
            </button>
          </>
        )}

        {payment.status === "FAILED" && (
          <>
            <FaCircleXmark className="text-5xl text-error" />
            <h1 className="text-2xl font-bold">Payment failed</h1>
            <p>Your request was not marked as paid and you were not charged by us.</p>
            {payment.failureReason && (
              <p className="text-sm opacity-80">Reason: {payment.failureReason}</p>
            )}
            <PayNowButton requestId={payment.request} label="Try again" />
          </>
        )}

        {payment.status === "CANCELLED" && (
          <>
            <FaCircleXmark className="text-5xl text-warning" />
            <h1 className="text-2xl font-bold">Payment cancelled</h1>
            <p>You cancelled the payment. Your request is still waiting to be paid.</p>
            <PayNowButton requestId={payment.request} label="Pay again" />
          </>
        )}

        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link href={requestLink} className="btn btn-outline btn-sm">
            View request
          </Link>
          <Link href="/dashboard/payments" className="btn btn-outline btn-sm">
            Payment history
          </Link>
        </div>
      </div>
    </div>
  );
}