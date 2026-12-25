"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { formatDate, formatStatus, REQUEST_STATUSES } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

// Operators only ever see these statuses
const operatorStatuses = REQUEST_STATUSES.filter(
  (item) => !["REQUESTED", "REJECTED"].includes(item)
);

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // Wait a moment after typing so we don't call the API on every key press
    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const query = new URLSearchParams({ search, status, sort, page, limit: 8 });
        const data = await apiFetch(`/api/operator/requests?${query}`);
        setRequests(data.requests);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        toast.error(error.message);
      }

      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, status, sort, page]);

  function changeFilter(setter) {
    return (event) => {
      setter(event.target.value);
      setPage(1);
    };
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Assigned Requests</h1>

      {/* Search, filter, sort */}
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={changeFilter(setSearch)}
          placeholder="Search by request number or customer..."
          className="input input-bordered w-full sm:max-w-xs"
        />

        <select
          value={status}
          onChange={changeFilter(setStatus)}
          className="select select-bordered w-full sm:w-48"
        >
          <option value="">All statuses</option>
          {operatorStatuses.map((item) => (
            <option key={item} value={item}>
              {formatStatus(item)}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={changeFilter(setSort)}
          className="select select-bordered w-full sm:w-40"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg bg-base-100 shadow-sm">
        <table className="table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Customer</th>
              <th>Pickup address</th>
              <th>Preferred date</th>
              <th>Categories</th>
              <th>Est. weight</th>
              <th>Status</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading &&
              [1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  <td colSpan={8}>
                    <div className="skeleton h-10 w-full"></div>
                  </td>
                </tr>
              ))}

            {!loading && requests.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center">
                  No requests found
                </td>
              </tr>
            )}

            {!loading &&
              requests.map((request) => (
                <tr key={request._id}>
                  <td className="font-medium">{request.requestNumber}</td>
                  <td>{request.customer.name}</td>
                  <td className="max-w-48 truncate">
                    {request.pickupAddress}, {request.areaName}
                  </td>
                  <td>{formatDate(request.preferredDate)}</td>
                  <td className="max-w-40 truncate">
                    {request.items.map((item) => item.categoryName).join(", ")}
                  </td>
                  <td>
                    {request.items.reduce((total, item) => total + item.estimatedWeight, 0)} kg
                  </td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/operator/requests/${request._id}`}
                      className="btn btn-sm btn-outline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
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