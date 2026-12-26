"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import {
  formatDate,
  formatMoney,
  CANCELLABLE_STATUSES,
} from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import RequestTimeline from "@/components/RequestTimeline";
import PayNowButton from "@/components/PayNowButton";

export default function RequestDetailsPage() {
  const { id } = useParams();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    async function loadRequest() {
      try {
        const data = await apiFetch(`/api/requests/${id}`);
        setRequest(data.request);
      } catch (error) {
        setNotFound(true);
      }

      setLoading(false);
    }

    loadRequest();
  }, [id]);

  async function handleCancel() {
    setCancelling(true);

    try {
      const data = await apiFetch(`/api/requests/${id}/cancel`, { method: "PATCH" });
      setRequest(data.request);
      setConfirmCancel(false);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
    }

    setCancelling(false);
  }

  if (loading) {
    return <div className="skeleton h-96 w-full"></div>;
  }

  if (notFound) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Request not found</h1>
        <p>This request does not exist, or it belongs to another account.</p>
        <Link href="/dashboard/requests" className="btn btn-success">
          Back to my requests
        </Link>
      </div>
    );
  }

  const estimatedTotalWeight = request.items.reduce(
    (total, item) => total + item.estimatedWeight,
    0
  );
  const hasActualWeight = request.items.some((item) => item.actualWeight !== null);
  const actualTotalWeight = request.items.reduce(
    (total, item) => total + (item.actualWeight || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/dashboard/requests" className="text-sm link">
            ← Back to my requests
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{request.requestNumber}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={request.status} />
          <StatusBadge status={request.paymentStatus} />

          {CANCELLABLE_STATUSES.includes(request.status) && (
            <button
              onClick={() => setConfirmCancel(true)}
              className="btn btn-sm btn-outline btn-error"
            >
              Cancel request
            </button>
          )}
        </div>
      </div>

      {request.status === "REJECTED" && request.rejectionReason && (
        <div className="alert alert-error">
          <span>
            <b>Rejected:</b> {request.rejectionReason}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Waste items */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <h2 className="card-title">Waste categories</h2>

              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Estimated</th>
                      <th>Actual</th>
                      <th>Unit price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {request.items.map((item) => (
                      <tr key={item.category}>
                        <td>{item.categoryName}</td>
                        <td>{item.estimatedWeight} kg</td>
                        <td>
                          {item.actualWeight !== null ? `${item.actualWeight} kg` : "-"}
                        </td>
                        <td>৳{item.unitPrice}/kg</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th>Total</th>
                      <th>{estimatedTotalWeight} kg</th>
                      <th>{hasActualWeight ? `${actualTotalWeight} kg` : "-"}</th>
                      <th></th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* Pickup and collection details */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body space-y-1 text-sm">
              <h2 className="card-title">Pickup details</h2>
              <p>
                <b>Address:</b> {request.pickupAddress}, {request.areaName}, {request.city}
              </p>
              <p>
                <b>Preferred:</b> {formatDate(request.preferredDate)},{" "}
                {request.preferredTimeSlot}
              </p>
              <p>
                <b>Scheduled pickup:</b>{" "}
                {request.scheduledDate
                  ? `${formatDate(request.scheduledDate)}, ${request.scheduledTimeSlot}`
                  : "Not scheduled yet"}
              </p>
              <p>
                <b>Assigned operator:</b> {request.operatorName || "Not assigned yet"}
              </p>
              {request.instructions && (
                <p>
                  <b>Your instructions:</b> {request.instructions}
                </p>
              )}
              {request.collectionNotes && (
                <p>
                  <b>Collection notes:</b> {request.collectionNotes}
                </p>
              )}
              {request.collectionProofImage && (
                <img
                  src={request.collectionProofImage}
                  alt="Collection proof"
                  className="mt-2 h-40 w-40 rounded-lg object-cover"
                />
              )}
            </div>
          </div>

          {/* Recycling summary: filled in after the operator processes the waste */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body text-sm">
              <h2 className="card-title">Recycling summary</h2>
              <p className="opacity-70">
                The recycling results will appear here after your waste has been
                processed.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Fees */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body space-y-1 text-sm">
              <h2 className="card-title">Fees</h2>
              <p className="flex justify-between">
                <span>Estimated fee</span>
                <b>{formatMoney(request.estimatedFee)}</b>
              </p>
              <p className="flex justify-between">
                <span>Final fee</span>
                <b>{request.finalFee !== null ? formatMoney(request.finalFee) : "Not ready"}</b>
              </p>
              <p className="flex justify-between">
                <span>Payment</span>
                <StatusBadge status={request.paymentStatus} />
              </p>
                            {request.status === "AWAITING_PAYMENT" &&
                request.paymentStatus !== "PAID" && (
                  <div className="space-y-2 pt-3">
                    {request.paymentStatus === "FAILED" && (
                      <p className="text-error">
                        Your last payment did not go through. You can try again.
                      </p>
                    )}
                    <PayNowButton
                      requestId={request._id}
                      label={request.paymentStatus === "FAILED" ? "Try again" : "Pay Now"}
                      className="btn btn-success w-full"
                    />
                  </div>
                )}
            </div>
          </div>

          {/* Timeline */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <h2 className="card-title mb-2">Progress</h2>
              <RequestTimeline timeline={request.timeline} />
            </div>
          </div>
        </div>
      </div>

      {/* Cancel confirmation */}
      {confirmCancel && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Cancel this request?</h3>
            <p className="py-3">
              You cannot undo this. You can always submit a new request later.
            </p>
            <div className="modal-action">
              <button onClick={() => setConfirmCancel(false)} className="btn">
                Keep request
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="btn btn-error"
              >
                {cancelling ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}