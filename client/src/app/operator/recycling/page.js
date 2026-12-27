"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // Wait a moment after typing so we don't call the API on every key press
    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const query = new URLSearchParams({ search, status, page, limit: 8 });
        const data = await apiFetch(`/api/operator/recycling?${query}`);
        setRequests(data.requests);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        toast.error(error.message);
      }

      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, status, page]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Sorting and Recycling</h1>
      <p className="text-sm opacity-80">
        Paid requests appear here. Record how each waste category was processed.
      </p>

      {/* Search and filter */}
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search by request number..."
          className="input input-bordered w-full sm:max-w-xs"
        />

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="select select-bordered w-full sm:w-52"
        >
          <option value="">All</option>
          <option value="PAID">Ready for recycling</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg bg-base-100 shadow-sm">
        <table className="table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Customer</th>
              <th>Collected</th>
              <th>Categories processed</th>
              <th>Status</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading &&
              [1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  <td colSpan={6}>
                    <div className="skeleton h-10 w-full"></div>
                  </td>
                </tr>
              ))}

            {!loading && requests.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center">
                  No paid requests found
                </td>
              </tr>
            )}

            {!loading &&
              requests.map((request) => {
                const processed = request.items.filter(
                  (item) => item.processingStatus === "PROCESSED"
                ).length;

                return (
                  <tr key={request._id}>
                    <td className="font-medium">{request.requestNumber}</td>
                    <td>{request.customer.name}</td>
                    <td>{formatDate(request.collectedAt)}</td>
                    <td>
                      {processed} of {request.items.length}
                    </td>
                    <td>
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/operator/recycling/${request._id}`}
                        className="btn btn-sm btn-outline"
                      >
                        {request.status === "PAID" ? "Process" : "View"}
                      </Link>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
          className="btn btn-sm"
        >
          Previous
        </button>
        <span className="text-sm">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={page >= totalPages}
          className="btn btn-sm"
        >
          Next
        </button>
      </div>
    </div>
  );
}