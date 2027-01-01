"use client";

import { useEffect, useState } from "react";
import { buildOrderQuery, getRemainingPayment } from "@/lib/deliveryPayment";
import { sessionFetch } from "@/lib/session";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";
const formatAmount = (amount) => `${currency}${(amount || 0).toLocaleString()}`;

export default function OrderPaymentSummary({
  batchReference,
  reference,
  cancelledReferences,
}) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    setSummary(null);
    sessionFetch(
      `/api/delivery-bookings/payment?${buildOrderQuery({ batchReference, reference })}`,
      { cache: "no-store" }
    )
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load the payment balance.");
        }
        if (active) setSummary(result);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load the payment balance."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [batchReference, reference, refreshCount]);

  const remaining =
    summary && getRemainingPayment(summary.deliveries, cancelledReferences);

  return (
    <section className="admin-payment-summary" aria-label="Order payment balance">
      <div className="admin-payment-summary-heading">
        <h3>Order payment balance</h3>
        <button
          disabled={isLoading}
          onClick={() => setRefreshCount((count) => count + 1)}
          type="button"
        >
          {isLoading ? "Loading…" : "Refresh"}
        </button>
      </div>
      {error && (
        <p className="admin-booking-error" role="alert">
          {error}
        </p>
      )}
      {remaining && (
        <dl>
          <div className="admin-payment-summary-remaining">
            <dt>Left to pay</dt>
            <dd>{formatAmount(remaining.total)}</dd>
          </div>
          <div>
            <dt>From sender</dt>
            <dd>{formatAmount(remaining.sender)}</dd>
          </div>
          <div>
            <dt>From recipient</dt>
            <dd>{formatAmount(remaining.recipient)}</dd>
          </div>
          <div>
            <dt>Already paid</dt>
            <dd>{formatAmount(remaining.paid)}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
