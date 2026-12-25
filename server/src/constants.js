// Request statuses, in the order of the normal workflow
const REQUEST_STATUS = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

const PAYMENT_STATUS = ["UNPAID", "PENDING", "PAID", "FAILED"];

const TIME_SLOTS = [
  "Morning (8am - 12pm)",
  "Afternoon (12pm - 4pm)",
  "Evening (4pm - 8pm)",
];

// A customer can only cancel before the collection starts
const CANCELLABLE_STATUSES = ["REQUESTED", "APPROVED", "SCHEDULED"];

module.exports = {
  REQUEST_STATUS,
  PAYMENT_STATUS,
  TIME_SLOTS,
  CANCELLABLE_STATUSES,
};