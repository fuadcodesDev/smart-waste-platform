"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoney, formatStatus, REQUEST_STATUSES } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

const paymentStatuses = ["UNPAID", "PENDING", "PAID", "FAILED"];

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // Wait a moment after typing so we don't call the API on every key press
    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const query = new URLSearchParams({
          search,
          status,
          paymentStatus,
          sort,
          page,
          limit: 8,
        });
        const data = await apiFetch(`/api/admin/requests?${query}`);
        setRequests(data.requests);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        toast.error(error.message);
      }

      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, status, paymentStatus, sort, page]);

  // Changing a filter always goes back to the first page
  function changeFilter(setter) {
    return (event) => {
      setter(event.target.value);
      setPage(1);
    };
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Collection Requests</h1>

      {/* Search, filters, sort */}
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
          <option value="">All request statuses</option>
          {REQUEST_STATUSES.map((item) => (
            <option key={item} value={item}>
              {formatStatus(item)}
            </option>
          ))}
        </select>

        <select
          value={paymentStatus}
          onChange={changeFilter(setPaymentStatus)}
          className="select select-bordered w-full sm:w-44"
        >
          <option value="">All payments</option>
          {paymentStatuses.map((item) => (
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
              <th>Date</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Fee</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading &&
              [1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  <td colSpan={7}>
                    <div className="skeleton h-10 w-full"></div>
                  </td>
                </tr>
              ))}

            {!loading && requests.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center">
                  No requests found
                </td>
              </tr>
            )}

            {!loading &&
              requests.map((request) => (
                <tr key={request._id}>
                  <td className="font-medium">{request.requestNumber}</td>
                  <td>{request.customer.name}</td>
                  <td>{formatDate(request.createdAt)}</td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>
                  <td>
                    <StatusBadge status={request.paymentStatus} />
                  </td>
                  <td>{formatMoney(request.finalFee ?? request.estimatedFee)}</td>
                  <td className="text-right">
                    <Link
                      href={`/admin/requests/${request._id}`}
                      className="btn btn-sm btn-outline"
                    >
                      View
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