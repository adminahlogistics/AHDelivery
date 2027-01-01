"use client";

import Link from "next/link";
import { useState } from "react";
import { FaArrowRight, FaCheck, FaMotorcycle } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";
import AuthAside from "@/components/site/AuthAside";

export default function RiderVerifyEmailForm({ initialEmail }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [notice, setNotice] = useState("");
  const [verified, setVerified] = useState(false);

  const verifyCode = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/rider/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        setError("The verification service returned an unreadable response. Please try again.");
        return;
      }

      if (
        !response.ok ||
        result?.success !== true ||
        result?.emailVerified !== true
      ) {
        setError(
          result?.message ||
            result?.error ||
            "We couldn't verify your email. Check the code and try again."
        );
        return;
      }

      setVerified(true);
    } catch {
      setError("We couldn't reach the verification service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendCode = async () => {
    setError("");
    setNotice("");
    setIsResending(true);
    try {
      const response = await fetch("/api/auth/rider/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.message || "Could not resend your verification code.");
      }
      setNotice(result.message || "A new verification code has been sent.");
    } catch (resendError) {
      setError(
        resendError instanceof Error
          ? resendError.message
          : "Could not resend your verification code."
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <main className="register-page">
      <LandingHeader />
      <section className="register-section has-aside">
        <AuthAside audience="rider" />
        <div className="register-card">
          <div className="register-brand-mark">
            {verified ? <FaCheck aria-hidden="true" /> : <FaMotorcycle aria-hidden="true" />}
          </div>
          {verified ? (
            <div className="verify-complete">
              <span className="eyebrow">RIDER EMAIL VERIFIED</span>
              <h1>You’re ready to roll.</h1>
              <p className="register-intro">
                Your email is verified. Thanks for joining the AH rider team.
              </p>
              <Link className="button register-submit" href="/">
                Back to AH Delivery <FaArrowRight aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              <span className="eyebrow">ONE LAST STEP</span>
              <h1>Confirm it’s you.</h1>
              <p className="register-intro">
                Enter the 6-digit code we sent to{" "}
                {initialEmail ? <strong>{initialEmail}</strong> : "your email"}.
              </p>

              <form className="register-form" onSubmit={verifyCode}>
                <label htmlFor="rider-verify-code">Verification code</label>
                <input
                  autoComplete="one-time-code"
                  className="verify-code-input"
                  id="rider-verify-code"
                  inputMode="numeric"
                  maxLength={6}
                  name="code"
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  pattern="[0-9]{6}"
                  placeholder="000000"
                  required
                  value={code}
                />

                {error && (
                  <p className="register-message register-error" role="alert">
                    {error}
                  </p>
                )}
                {notice && (
                  <p className="register-message register-success" role="status">
                    {notice}
                  </p>
                )}
                <button
                  className="button register-submit"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? "Verifying…" : "Verify my email"}
                  {!isSubmitting && <FaArrowRight aria-hidden="true" />}
                </button>
              </form>

              <p className="register-home-link">
                Didn’t receive the code?{" "}
                <button
                  className="text-link-button"
                  disabled={isResending}
                  onClick={resendCode}
                  type="button"
                >
                  {isResending ? "Sending…" : "Resend code"}
                </button>
              </p>
              <p className="register-home-link">
                Need to start again? <Link href="/rider-signup">Return to rider signup</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
