const PENDING_PAYMENT_KEY = "ah_pending_payment";

// An order is identified by its batch reference, or a single delivery by its own.
export function buildOrderQuery({ batchReference, reference }) {
  return new URLSearchParams(
    batchReference ? { batchReference } : { reference }
  ).toString();
}

// Remembers which order is being paid while the customer is on SeerBit.
export function savePendingPayment(payment) {
  try {
    window.sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(payment));
  } catch {
    // Storage can be blocked; payment still works without it.
  }
}

function readPendingPayment() {
  try {
    return JSON.parse(window.sessionStorage.getItem(PENDING_PAYMENT_KEY)) || {};
  } catch {
    return {};
  }
}

// Works out the order and payment from the return URL, filling gaps from storage.
export function resolveReturnedPayment(queryString) {
  const search = new URLSearchParams(queryString);
  const pending = readPendingPayment();
  // The payment provider may send its payment reference back as "reference".
  const urlReference = search.get("reference") || "";
  const isPaymentReference = urlReference.startsWith("PAY-");
  const urlPaymentReference =
    search.get("paymentReference") || (isPaymentReference ? urlReference : "");
  const batchReference = search.get("batchReference") || "";
  const reference = isPaymentReference ? "" : urlReference;

  const matchesPending =
    (!urlPaymentReference || urlPaymentReference === pending.paymentReference) &&
    (!batchReference || batchReference === pending.batchReference) &&
    (!reference || reference === pending.reference);
  const saved = matchesPending ? pending : {};

  return {
    paymentReference: urlPaymentReference || saved.paymentReference || "",
    batchReference: batchReference || saved.batchReference || "",
    reference: reference || saved.reference || "",
  };
}

// Splits an order's unpaid fees by payer. Adds up deliveries rather than the
// summary totals, because those can count the same fee more than once.
export function getRemainingPayment(deliveries = [], cancelledReferences = []) {
  const balance = { total: 0, sender: 0, recipient: 0, paid: 0 };
  deliveries.forEach((delivery) => {
    const amount = delivery.amount || 0;
    if (["paid", "collected"].includes(delivery.paymentStatus)) {
      balance.paid += amount;
    } else if (!cancelledReferences.includes(delivery.reference)) {
      const payer =
        delivery.paymentResponsibility === "recipient" ? "recipient" : "sender";
      balance[payer] += amount;
      balance.total += amount;
    }
  });
  return balance;
}
