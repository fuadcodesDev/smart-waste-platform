import { formatStatus } from "@/lib/format";

const colors = {
  // Request statuses
  REQUESTED: "badge-warning",
  APPROVED: "badge-info",
  REJECTED: "badge-error",
  SCHEDULED: "badge-info",
  COLLECTED: "badge-secondary",
  AWAITING_PAYMENT: "badge-warning",
  PAID: "badge-success",
  COMPLETED: "badge-success",
  CANCELLED: "badge-ghost",
  // Payment statuses (PAID is shared with the list above)
  UNPAID: "badge-warning",
  PENDING: "badge-info",
  FAILED: "badge-error",
    PROCESSED: "badge-success",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${colors[status] || "badge-ghost"}`}>
      {formatStatus(status)}
    </span>
  );
}