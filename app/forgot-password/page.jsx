"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowRight, FaShippingFast } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";
import AuthAside from "@/components/site/AuthAside";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setEmail(new URLSearchParams(window.location.search).get("email") || "");
  }, []);

  const submitRequest = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The password recovery service returned an unreadable response.");
      }

      if (!response.ok || result?.success !== true) {
        throw new Error(
          result?.message || "We couldn't request a password reset. Please try again."
        );
      }
      const normalizedEmail = email.trim().toLowerCase();
      router.push(
        `/reset-password?email=${encodeURIComponent(normalizedEmail)}&sent=1`
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We couldn't request a password reset. Please try again."
      );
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
          <span className="eyebrow">ACCOUNT RECOVERY</span>
          <h1>Forgot your password?</h1>
          <p className="register-intro">
            Enter your account email and we’ll send a six-digit reset code.
          </p>

          <form className="register-form" onSubmit={submitRequest}>
            <label htmlFor="forgot-password-email">Email address</label>
            <input
              autoComplete="email"
              id="forgot-password-email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />

            {error && (
              <p className="register-message register-error" role="alert">{error}</p>
            )}
            <button className="button register-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Sending…" : "Send reset code"}
              {!isSubmitting && <FaArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className="register-home-link">
            Remembered your password? <Link href="/login">Log in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
