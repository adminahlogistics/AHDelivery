"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import Arrow from "@/components/site/Arrow";
import HelpCard from "@/components/site/HelpCard";
import LandingHeader from "@/components/LandingHeader";
import { buildOrderQuery, savePendingPayment } from "@/lib/deliveryPayment";

export default function PaymentPage() {
  const [reference, setReference] = useState("");
  const [batchReference, setBatchReference] = useState("");
  const [orderDetails, setOrderDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const selectedBatchReference = search.get("batchReference") || "";
    const selectedReference = search.get("deliveryBooking") || "";
    setBatchReference(selectedBatchReference);
    setReference(selectedReference);

    if (!selectedBatchReference && !selectedReference) {
      setIsLoading(false);
      return;
    }

    const orderQuery = buildOrderQuery({
      batchReference: selectedBatchReference,
      reference: selectedReference,
    });
    fetch(`/api/delivery-bookings/payment?${orderQuery}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load the order total.");
        }
        setOrderDetails(result);
      })
      .catch((loadError) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load the order total."
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    // Signed-in customers get their receipt by email; guests pay without one.
    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((session) => {
        if (session.authenticated && session.user?.email) {
          setEmail(session.user.email);
        }
      })
      .catch(() => {});

    // Re-enable the button when the browser's Back button restores this page.
    const handlePageShow = (event) => {
      if (event.persisted) setIsRedirecting(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const continueToPayment = async () => {
    setIsRedirecting(true);
    setError("");
    try {
      const order = batchReference ? { batchReference } : { reference };
      const response = await fetch("/api/delivery-bookings/payment/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(email ? { ...order, email } : order),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to start payment.");
      }
      if (!result.link?.startsWith("https://")) {
        throw new Error("Unable to open the payment page. Please try again.");
      }

      savePendingPayment({
        ...order,
        paymentReference: result.paymentReference,
      });
      window.location.assign(result.link);
    } catch (paymentError) {
      setError(
        paymentError instanceof Error
          ? paymentError.message
          : "Unable to start payment. Please try again."
      );
      setIsRedirecting(false);
    }
  };

  const amountDueNow = orderDetails?.amountDueNow ?? 0;

  return (
    <>
      <div className="checkout-page">
        <LandingHeader />
        <main className="checkout-main">
          <div className="checkout-card">
            <p className="site-eyebrow">Secure checkout</p>
            <h1>
              Confirm delivery payment
            </h1>
            {reference || batchReference ? (
              <>
                <p className="mt-6 text-gray-600">
                  Order <strong>{batchReference || reference}</strong>
                </p>
                <p className="checkout-amount">
                  {isLoading ? "Loading…" : `₦${amountDueNow.toLocaleString()}`}
                </p>
                <p className="mt-2 text-sm text-gray-600">Payable now</p>
                {orderDetails?.deliveries?.length > 0 && (
                <div className="mt-6 rounded-xl border border-gray-200 text-left">
                  {orderDetails.deliveries.map((delivery) => (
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
                            ? reference
                              ? delivery.paymentStatus === "paid"
                                ? "Recipient payment complete"
                                : "Recipient payment link"
                              : "Pay on delivery"
                            : delivery.paymentStatus === "paid"
                              ? "Already paid"
                              : "Pay now"}
                        </small>
                      </span>
                      <strong className="whitespace-nowrap text-sm text-gray-800">
                        ₦{delivery.amount.toLocaleString()}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
                {amountDueNow > 0 ? (
                  <>
                    <button
                      className="site-button is-primary"
                      disabled={isRedirecting}
                      onClick={continueToPayment}
                      type="button"
                  >
                      {isRedirecting ? "Opening secure payment…" : "Continue to payment"}
                      <Arrow />
                    </button>
                    <p className="mt-3 text-sm text-gray-500">
                      You will be taken to SeerBit to pay securely.
                    </p>
                  </>
              ) : orderDetails && !isLoading ? (
                <Link
                  className="site-button is-primary"
                  href={`/delivery-payment-complete?${buildOrderQuery({ batchReference, reference })}`}
                >
                  Continue to order confirmation <Arrow />
                </Link>
              ) : null}
              </>
          ) : (
            <p className="mt-6 text-gray-600">No delivery reference was provided.</p>
          )}
            {error && <p className="mt-5 text-sm text-red-700" role="alert">{error}</p>}
            <Link className="mt-6 block text-sm text-gray-600 underline" href="/">
              Cancel and return home
            </Link>
          </div>
          <HelpCard text="Our team is happy to help with your order." />
        </main>
      </div>
      <Footer />
    </>
  );
}
