"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

export default function OperatorDetailsModal({ operator, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDetails() {
      try {
        setDetails(await apiFetch(`/api/operators/${operator._id}`));
      } catch (error) {
        toast.error(error.message);
      }

      setLoading(false);
    }

    loadDetails();
  }, [operator._id]);

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <h3 className="text-lg font-bold">{operator.name}</h3>

        <div className="space-y-1 py-3 text-sm">
          <p>
            <b>Email:</b> {operator.email}
          </p>
          <p>
            <b>Phone:</b> {operator.phone || "-"}
          </p>
          <p>
            <b>Status:</b> {operator.isActive !== false ? "Active" : "Inactive"}
          </p>
          <p>
            <b>Joined:</b> {formatDate(operator.createdAt)}
          </p>
        </div>

        {loading && <div className="skeleton h-40 w-full"></div>}

        {!loading && details && (
          <>
            {/* Collection statistics */}
            <h4 className="mb-2 font-semibold">Collection statistics</h4>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-lg bg-base-200 p-3 text-center">
                <p className="text-xl font-bold">{details.stats.totalAssigned}</p>
                <p className="text-xs opacity-70">Assigned</p>
              </div>
              <div className="rounded-lg bg-base-200 p-3 text-center">
                <p className="text-xl font-bold">{details.stats.active}</p>
                <p className="text-xs opacity-70">Upcoming</p>
              </div>
              <div className="rounded-lg bg-base-200 p-3 text-center">
                <p className="text-xl font-bold">{details.stats.collected}</p>
                <p className="text-xs opacity-70">Collected</p>
              </div>
              <div className="rounded-lg bg-base-200 p-3 text-center">
                <p className="text-xl font-bold">{details.stats.completed}</p>
                <p className="text-xs opacity-70">Completed</p>
              </div>
              <div className="rounded-lg bg-base-200 p-3 text-center">
                <p className="text-xl font-bold">{details.stats.totalWeight} kg</p>
                <p className="text-xs opacity-70">Weight</p>
              </div>
            </div>

            {/* Latest assigned requests */}
            <h4 className="mb-2 mt-5 font-semibold">Latest assigned requests</h4>

            {details.recentRequests.length === 0 && (
              <p className="text-sm opacity-70">No requests have been assigned yet.</p>
            )}

            {details.recentRequests.length > 0 && (
              <div className="overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Request</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.recentRequests.map((request) => (
                      <tr key={request._id}>
                        <td>
                          <Link href={`/admin/requests/${request._id}`} className="link">
                            {request.requestNumber}
                          </Link>
                        </td>
                        <td>{request.customer.name}</td>
                        <td>{formatDate(request.createdAt)}</td>
                        <td>
                          <StatusBadge status={request.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <div className="modal-action">
          <button onClick={onClose} className="btn">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}