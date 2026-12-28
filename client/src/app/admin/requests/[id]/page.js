"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import RequestTimeline from "@/components/RequestTimeline";
import RecyclingSummary from "@/components/RecyclingSummary";
import AssignOperatorModal from "@/components/admin/AssignOperatorModal";
import RejectRequestModal from "@/components/admin/RejectRequestModal";
import CancelRequestModal from "@/components/admin/CancelRequestModal";

export default function AdminRequestDetailsPage() {
  const { id } = useParams();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  useEffect(() => {
    async function loadRequest() {
      try {
        const data = await apiFetch(`/api/admin/requests/${id}`);
        setRequest(data.request);
      } catch (error) {
        setNotFound(true);
      }

      setLoading(false);
    }

    loadRequest();
  }, [id]);

  // Called by the pop-ups after a successful change
  function handleUpdated(updatedRequest) {
    setRequest(updatedRequest);
    setAssignOpen(false);
    setRejectOpen(false);
    setCancelOpen(false);
  }

  if (loading) {
    return <div className="skeleton h-96 w-full"></div>;
  }

  if (notFound) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Request not found</h1>
        <Link href="/admin/requests" className="btn btn-success">
          Back to requests
        </Link>
      </div>
    );
  }

  const canApprove = request.status === "REQUESTED";
  const canChangeOperator = ["APPROVED", "SCHEDULED"].includes(request.status);
  const canStop = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status);

  return (
    <div className="space-y-6">
      {/* Heading and actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/requests" className="text-sm link">
            ← Back to requests
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{request.requestNumber}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={request.status} />
          <StatusBadge status={request.paymentStatus} />

          {canApprove && (
            <button onClick={() => setAssignOpen(true)} className="btn btn-sm btn-success">
              Approve and assign
            </button>
          )}
          {canChangeOperator && (
            <button onClick={() => setAssignOpen(true)} className="btn btn-sm btn-outline">
              Change operator
            </button>
          )}
          {canStop && (
            <>
              <button
                onClick={() => setRejectOpen(true)}
                className="btn btn-sm btn-outline btn-error"
              >
                Reject
              </button>
              <button onClick={() => setCancelOpen(true)} className="btn btn-sm btn-outline">
                Cancel request
              </button>
            </>
          )}
        </div>
      </div>

      {request.status === "REJECTED" && (
        <div className="alert alert-error">
          <span>
            <b>Rejected:</b> {request.rejectionReason}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Customer */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body space-y-1 text-sm">
              <h2 className="card-title">Customer</h2>
              <p>
                <b>Name:</b> {request.customer.name}
              </p>
              <p>
                <b>Email:</b> {request.customer.email}
              </p>
              <p>
                <b>Phone:</b> {request.customer.phone || "-"}
              </p>
            </div>
          </div>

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
                      <th>Photo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {request.items.map((item) => (
                      <tr key={item.category}>
                        <td>
                          {item.categoryName}
                          {item.description && (
                            <p className="text-xs opacity-70">{item.description}</p>
                          )}
                        </td>
                        <td>{item.estimatedWeight} kg</td>
                        <td>{item.actualWeight !== null ? `${item.actualWeight} kg` : "-"}</td>
                        <td>৳{item.unitPrice}/kg</td>
                        <td>
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.categoryName}
                              className="h-12 w-12 rounded object-cover"
                            />
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pickup */}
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
                  <b>Customer instructions:</b> {request.instructions}
                </p>
              )}
              {request.collectionNotes && (
                <p>
                  <b>Collection notes:</b> {request.collectionNotes}
                </p>
              )}
            </div>
          </div>

          {/* Recycling */}
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body text-sm">
              <h2 className="card-title">Recycling summary</h2>
              <RecyclingSummary items={request.items} />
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

      {assignOpen && (
        <AssignOperatorModal
          request={request}
          onClose={() => setAssignOpen(false)}
          onDone={handleUpdated}
        />
      )}

      {rejectOpen && (
        <RejectRequestModal
          request={request}
          onClose={() => setRejectOpen(false)}
          onDone={handleUpdated}
        />
      )}

      {cancelOpen && (
        <CancelRequestModal
          request={request}
          onClose={() => setCancelOpen(false)}
          onDone={handleUpdated}
        />
      )}
    </div>
  );
}