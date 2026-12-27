"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import RecyclingSummary from "@/components/RecyclingSummary";
import RecyclingItemForm from "@/components/operator/RecyclingItemForm";

export default function OperatorRecyclingDetailsPage() {
  const { id } = useParams();

  const [request, setRequest] = useState(null);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [confirmComplete, setConfirmComplete] = useState(false);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [requestData, centerData] = await Promise.all([
          apiFetch(`/api/operator/recycling/${id}`),
          apiFetch("/api/operator/recycling/centers"),
        ]);
        setRequest(requestData.request);
        setCenters(centerData.centers);
      } catch (error) {
        setNotFound(true);
      }

      setLoading(false);
    }

    loadData();
  }, [id]);

  async function handleComplete() {
    setCompleting(true);

    try {
      const data = await apiFetch(`/api/operator/recycling/${id}/complete`, {
        method: "PATCH",
      });
      setRequest(data.request);
      setConfirmComplete(false);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
      setConfirmComplete(false);
    }

    setCompleting(false);
  }

  if (loading) {
    return <div className="skeleton h-96 w-full"></div>;
  }

  if (notFound) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Request not found</h1>
        <p>This request is not paid yet, or it is assigned to another operator.</p>
        <Link href="/operator/recycling" className="btn btn-success">
          Back to recycling
        </Link>
      </div>
    );
  }

  const isCompleted = request.status === "COMPLETED";
  const allProcessed = request.items.every((item) => item.processingStatus === "PROCESSED");
  const processedCount = request.items.filter(
    (item) => item.processingStatus === "PROCESSED"
  ).length;

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/operator/recycling" className="text-sm link">
            ← Back to recycling
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{request.requestNumber}</h1>
          <p className="text-sm opacity-80">Customer: {request.customer.name}</p>
        </div>

        <StatusBadge status={request.status} />
      </div>

      {/* Completed: read-only summary */}
      {isCompleted && (
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body">
            <h2 className="card-title">Recycling summary</h2>
            <RecyclingSummary items={request.items} />
          </div>
        </div>
      )}

      {/* Not completed yet: one form per category */}
      {!isCompleted && (
        <>
          <p className="text-sm">
            Processed: <b>{processedCount}</b> of <b>{request.items.length}</b> categories
          </p>

          <div className="space-y-4">
            {request.items.map((item) => (
              <RecyclingItemForm
                key={item.category}
                requestId={request._id}
                item={item}
                centers={centers}
                onSaved={setRequest}
              />
            ))}
          </div>

          <div className="flex flex-col items-end gap-2">
            {!allProcessed && (
              <p className="text-sm opacity-70">
                Save every category to enable the Complete button.
              </p>
            )}
            <button
              onClick={() => setConfirmComplete(true)}
              disabled={!allProcessed}
              className="btn btn-success"
            >
              Mark request as completed
            </button>
          </div>
        </>
      )}

      {/* Confirm before completing */}
      {confirmComplete && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Complete this request?</h3>
            <p className="py-3">
              The customer will be told that the recycling is finished. After this you
              cannot change the recycling information.
            </p>
            <div className="modal-action">
              <button onClick={() => setConfirmComplete(false)} className="btn">
                Go back
              </button>
              <button
                onClick={handleComplete}
                disabled={completing}
                className="btn btn-success"
              >
                {completing ? "Completing..." : "Yes, complete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}