"use client";

import Link from "next/link";
import { useId, useState } from "react";
import Arrow from "@/components/site/Arrow";
import {
  getPayerLabel,
  getPaymentStatusLabel,
  getStatusLabel,
  normalizeStatus,
} from "@/lib/deliveryStatus";

const UNPAID_STATUSES = ["not_started", "pending", "due_on_delivery", "failed"];

const canPay = (delivery) =>
  UNPAID_STATUSES.includes(delivery.payment?.status) &&
  !["cancelled", "completed"].includes(normalizeStatus(delivery.status));

export default function OrderLookup() {
  const helpId = useId();
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveries, setDeliveries] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const findOrder = async (event) => {
    event.preventDefault();
    const value = reference.trim().toUpperCase();
    setDeliveries(null);
    if (!/^AHB?-[A-Z0-9]+$/.test(value)) {
      setError("Enter a reference that starts with AHB- or AH-.");
      return;
    }
    if (!/^\+?[0-9\s()-]{7,30}$/.test(phone.trim())) {
      setError("Enter the sender’s or recipient’s phone number.");
      return;
    }

    setError("");
    setIsLoading(true);
    try {
      const response = await fetch("/api/delivery-bookings/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: value, phone: phone.trim() }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not find this delivery.");
      }
      setDeliveries(result.deliveries || []);
    } catch (lookupError) {
      setError(
        lookupError instanceof Error
          ? lookupError.message
          : "Could not find this delivery."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="site-lookup" noValidate onSubmit={findOrder}>
      <div className="site-lookup-fields">
        <input
          aria-describedby={helpId}
          aria-label="Order reference"
          autoCapitalize="characters"
          autoComplete="off"
          className="is-reference"
          onChange={(event) => {
            setReference(event.target.value);
            setError("");
          }}
          placeholder="Order reference"
          value={reference}
        />
        <input
          aria-describedby={helpId}
          aria-label="Phone number on the order"
          autoComplete="tel"
          onChange={(event) => {
            setPhone(event.target.value);
            setError("");
          }}
          placeholder="Phone number"
          type="tel"
          value={phone}
        />
        <button
          className="site-button is-primary"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? "Checking…" : "Check"} <Arrow />
        </button>
      </div>
      <p className={error ? "is-error" : ""} id={helpId} role="status">
        {error ||
          "Use the order reference and the sender’s or recipient’s phone number."}
      </p>
      {deliveries && (
        <ul aria-label="Delivery progress" className="site-lookup-results">
          {deliveries.map((delivery) => (
            <li key={delivery.reference}>
              <strong>{getStatusLabel(delivery.status)}</strong>
              <span>
                {delivery.reference} · To {delivery.delivery?.address}
              </span>
              <span>
                {getPayerLabel(delivery.payment?.responsibility)} ·{" "}
                {getPaymentStatusLabel(delivery.payment?.status)}
              </span>
              {delivery.rider?.name && (
                <span>
                  Rider: {delivery.rider.name}{" "}
                  {delivery.rider.phone && (
                    <a href={`tel:${delivery.rider.phone}`}>
                      {delivery.rider.phone}
                    </a>
                  )}
                </span>
              )}
              {canPay(delivery) && (
                <Link
                  href={`/payment?deliveryBooking=${encodeURIComponent(delivery.reference)}`}
                >
                  Pay for this delivery
                </Link>
              )}
            </li>
          ))}
          {!deliveries.length && <li>No deliveries were found on this order.</li>}
        </ul>
      )}
    </form>
  );
}
