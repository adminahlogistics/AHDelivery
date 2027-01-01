"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowRight, FaShippingFast } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";
import AuthAside from "@/components/site/AuthAside";

export default function VerifyEmailForm({ initialEmail }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitCode = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        setError("The verification service returned an unreadable response. Please try again.");
        return;
      }

      if (!response.ok || result?.success !== true) {
        setError(
          result?.message ||
            result?.error ||
            "We couldn't verify your email. Check the code and try again."
        );
        return;
      }

      router.replace(
        `/login?verified=1&email=${encodeURIComponent(email.trim().toLowerCase())}`
      );
    } catch {
      setError("We couldn't reach the verification service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <LandingHeader />
      <section className="register-section has-aside">
        <AuthAside />
        <div className="register-card">
          <div className="register-brand-mark">
            <FaShippingFast aria-hidden="true" />
          </div>
          <span className="eyebrow">ONE LAST STEP</span>
          <h1>Verify your email</h1>
          <p className="register-intro">
            Enter the code we sent to your email address.
          </p>

          <form className="register-form" onSubmit={submitCode}>
            <label htmlFor="verify-email">Email address</label>
            <input
              autoComplete="email"
              id="verify-email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />

            <label htmlFor="verify-code">Verification code</label>
            <input
              autoComplete="one-time-code"
              className="verify-code-input"
              id="verify-code"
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

            <button
              className="button register-submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Verifying…" : "Verify email"}
              {!isSubmitting && <FaArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className="register-home-link">
            Need to start over? <Link href="/register">Return to sign up</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
