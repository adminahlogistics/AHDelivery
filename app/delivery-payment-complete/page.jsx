"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buildOrderQuery, resolveReturnedPayment } from "@/lib/deliveryPayment";

const MAX_CHECKS = 5;
const CHECK_INTERVAL_MS = 3000;

async function readResult(response) {
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || "Payment status could not be checked.");
  }
  return result;
}

function verifyPayment(paymentReference) {
  return fetch("/api/delivery-bookings/payment/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentReference }),
  }).then(readResult);
}

const STATUS_CONTENT = {
  checking: ["Checking order status…", "We are verifying your delivery order."],
  paid: [
    "Order placed · Payment received",
    "Thank you. Your payment has been confirmed.",
  ],
  not_required: [
    "Order placed · Pay on delivery",
    "Your deliveries are recorded. Recipients can pay the rider or use a payment link shared by the rider.",
  ],
  pending: [
    "Payment not confirmed yet",
    "If you have already paid, confirmation can take a few minutes. Check again before paying a second time.",
  ],
  failed: ["Payment failed", "Your payment did not go through. You can try again."],
  review: [
    "Payment under review",
    "We received your payment and our team is checking it. Please do not pay again.",
  ],
  not_found: ["Order not found", "No order or payment reference was provided."],
  unavailable: [
    "Order status unavailable",
    "We could not check your payment right now. If you have already paid, please do not pay again; check back shortly.",
  ],
};

export default function DeliveryPaymentCompletePage() {
  const [status, setStatus] = useState("checking");
  const [reference, setReference] = useState("");
  const [batchReference, setBatchReference] = useState("");
  const [order, setOrder] = useState(null);
  const [checkRound, setCheckRound] = useState(0);

  useEffect(() => {
    let active = true;
    let timer;
    const payment = resolveReturnedPayment(window.location.search);
    const { paymentReference } = payment;
    const hasOrder = Boolean(payment.batchReference || payment.reference);
    setReference(payment.reference);
    setBatchReference(payment.batchReference);
    setStatus("checking");
    if (!paymentReference && !hasOrder) {
      setStatus("not_found");
      return undefined;
    }

    const check = async (attempt) => {
      // Verify first: it makes the backend record the payment on the order.
      const verified = paymentReference
        ? await verifyPayment(paymentReference).catch(() => null)
        : null;
      const summary = hasOrder
        ? await fetch(`/api/delivery-bookings/payment?${buildOrderQuery(payment)}`)
            .then(readResult)
            .catch(() => null)
        : null;
      if (!active) return;

      if (summary) setOrder(summary);
      const isPaid = verified?.status === "paid" || summary?.status === "paid";
      if (!isPaid && verified?.status === "pending" && attempt < MAX_CHECKS) {
        timer = setTimeout(() => check(attempt + 1), CHECK_INTERVAL_MS);
        return;
      }

      if (isPaid) setStatus("paid");
      else if (paymentReference && !verified) setStatus("unavailable");
      else setStatus(verified?.status || summary?.status || "unavailable");
    };
    check(1);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [checkRound]);

  const [heading, message] = STATUS_CONTENT[status] || STATUS_CONTENT.unavailable;
  const orderReference = batchReference || reference;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-orange-600">
          AH Parcel Delivery
        </p>
        <h1 className="text-2xl font-semibold text-gray-900">
          {heading}
        </h1>
        <p className="mt-4 leading-7 text-gray-600">
          {message}
        </p>
        {orderReference && (
          <p className="mt-4 text-sm text-gray-700">
            Order reference: <strong>{orderReference}</strong>
          </p>
        )}

        {order && (
          <div className="mt-6 rounded-xl border border-gray-200 text-left">
            <div className="grid grid-cols-2 gap-3 border-b border-gray-100 p-4 text-sm">
              <span className="text-gray-500">Deliveries</span>
              <strong className="text-right">{order.deliveryCount}</strong>
              <span className="text-gray-500">Pay on delivery</span>
              <strong className="text-right">
                ₦{order.podDueTotal.toLocaleString()}
              </strong>
              <span className="text-gray-500">Already paid</span>
              <strong className="text-right">
                ₦{order.amountPaidNow.toLocaleString()}
              </strong>
            </div>
            {order.deliveries.map((delivery) => (
              <div
                className="flex items-start justify-between gap-4 border-b border-gray-100 px-4 py-3 last:border-b-0"
                key={delivery.reference}
              >
                <span>
                  <strong className="block text-sm text-gray-800">
                    {delivery.recipient?.name || "Recipient"}
                  </strong>
                  <small className="text-gray-500">
                    {delivery.paymentResponsibility === "recipient"
                      ? delivery.paymentStatus === "paid"
                        ? "Paid online"
                        : delivery.paymentStatus === "collected"
                          ? "Pay on delivery · collected"
                          : "Pay on delivery · due"
                      : delivery.paymentStatus === "paid"
                        ? "Paid now"
                        : "Payment pending"}
                  </small>
                </span>
                <strong className="whitespace-nowrap text-sm text-gray-800">
                  ₦{delivery.amount.toLocaleString()}
                </strong>
              </div>
            ))}
          </div>
        )}

        {["pending", "unavailable"].includes(status) && (
          <button
            className="mt-6 block w-full rounded-full bg-orange-600 px-5 py-2.5 font-medium text-white hover:bg-orange-700"
            onClick={() => setCheckRound((round) => round + 1)}
            type="button"
          >
            Check again
          </button>
        )}
        {["pending", "failed"].includes(status) && orderReference && (
          <Link
            className="mt-4 inline-block rounded-full border border-gray-300 px-5 py-2.5 font-medium text-gray-700"
            href={
              batchReference
                ? `/payment?${buildOrderQuery({ batchReference })}`
                : `/payment?deliveryBooking=${encodeURIComponent(reference)}`
            }
          >
            Return to checkout
          </Link>
        )}
        <div>
          <Link className="mt-6 inline-block text-sm font-medium text-gray-700 underline" href="/">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
