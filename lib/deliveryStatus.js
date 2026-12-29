// Shared by the back office and the rider dashboard so both describe a
// delivery the same way.
export const DELIVERY_STATUSES = [
  { key: "pending_payment", label: "Awaiting payment" },
  { key: "pending", label: "Pending" },
  { key: "assigned", label: "Assigned" },
  { key: "in_transit", label: "In transit" },
  { key: "at_hub", label: "At hub · Awaiting final delivery" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const PAYMENT_STATUS_LABELS = {
  paid: "Paid",
  collected: "Collected by rider",
  due_on_delivery: "Due on delivery",
  pending: "Awaiting payment",
};

const PAYER_LABELS = {
  sender: "Sender pays",
  sender_on_pickup: "Sender pays at pickup",
  recipient: "Recipient pays",
};

export function normalizeStatus(status) {
  if (status === "paid") return "pending";
  if (status === "in_progress") return "in_transit";
  return status;
}

export function getStatusLabel(status) {
  return (
    DELIVERY_STATUSES.find((item) => item.key === normalizeStatus(status))
      ?.label ||
    status ||
    "Unknown"
  );
}

export function getPaymentStatusLabel(status) {
  return (
    PAYMENT_STATUS_LABELS[status] ||
    (status || "not_started").replaceAll("_", " ")
  );
}

export function getPayerLabel(responsibility) {
  return PAYER_LABELS[responsibility] || PAYER_LABELS.sender;
}

// Accepting a job keeps its status at "assigned" and records the time. An
// acceptance older than the assignment belongs to a previous rider.
export function isAcceptedByRider(booking) {
  if (!booking?.riderAcceptedAt) return false;
  return (
    !booking.assignedAt ||
    new Date(booking.riderAcceptedAt) >= new Date(booking.assignedAt)
  );
}
