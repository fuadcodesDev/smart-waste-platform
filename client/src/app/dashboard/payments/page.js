"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

const paymentStatuses = ["PENDING", "PAID", "FAILED", "CANCELLED"];

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    // Wait a moment after typing so we don't call the API on every key press
    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const query = new URLSearchParams({ search, status, page, limit: 8 });
        const data = await apiFetch(`/api/payments?${query}`);
        setPayments(data.payments);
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
      <h1 className="text-2xl font-bold">Payment History</h1>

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
          className="select select-bordered w-full sm:w-44"
        >
          <option value="">All statuses</option>
          {paymentStatuses.map((item) => (
            <option key={item} value={item}>
              {item.charAt(0) + item.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg bg-base-100 shadow-sm">
        <table className="table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Transaction ID</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Date</th>
              <th>Status</th>
              <th className="text-right">Details</th>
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

            {!loading && payments.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center">
                  No payments found
                </td>
              </tr>
            )}

            {!loading &&
              payments.map((payment) => (
                <tr key={payment._id}>
                  <td className="font-medium">{payment.requestNumber}</td>
                  <td className="max-w-40 truncate">
                    {payment.transactionId || payment.tranId}
                  </td>
                  <td>{formatMoney(payment.amount)}</td>
                  <td>{payment.method || "-"}</td>
                  <td>{formatDateTime(payment.paidAt || payment.createdAt)}</td>
                  <td>
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => setViewing(payment)}
                      className="btn btn-sm btn-outline"
                    >
                      View Details
                    </button>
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

      {/* Details pop-up */}
      {viewing && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Payment details</h3>

            <div className="space-y-2 py-4 text-sm">
              <p>
                <b>Request:</b>{" "}
                <Link href={`/dashboard/requests/${viewing.request}`} className="link">
                  {viewing.requestNumber}
                </Link>
              </p>
              <p>
                <b>Status:</b> <StatusBadge status={viewing.status} />
              </p>
              <p>
                <b>Amount:</b> {formatMoney(viewing.amount)}
              </p>
              <p>
                <b>Method:</b> {viewing.method || "-"}
              </p>
              <p>
                <b>Our payment ID:</b> {viewing.tranId}
              </p>
              <p>
                <b>Bank transaction ID:</b> {viewing.transactionId || "-"}
              </p>
              <p>
                <b>Started:</b> {formatDateTime(viewing.createdAt)}
              </p>
              <p>
                <b>Paid on:</b> {formatDateTime(viewing.paidAt)}
              </p>
              {viewing.failureReason && (
                <p>
                  <b>Reason:</b> {viewing.failureReason}
                </p>
              )}
            </div>

            <div className="modal-action">
              <button onClick={() => setViewing(null)} className="btn">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}