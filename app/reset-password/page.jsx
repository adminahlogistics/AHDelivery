"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowRight, FaShippingFast } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";
import AuthAside from "@/components/site/AuthAside";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEmail(params.get("email") || "");
    setCodeSent(params.get("sent") === "1");
  }, []);

  const submitReset = async (event) => {
    event.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter the email address that received the reset code.");
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the six-digit code sent to your email.");
      return;
    }
    if (password.length < 10) {
      setError("Your password must be at least 10 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code,
          password,
        }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The password reset service returned an unreadable response.");
      }

      if (!response.ok || result?.success !== true) {
        throw new Error(result?.message || "We couldn't reset your password.");
      }
      router.replace("/login?reset=1");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We couldn't reset your password. Please try again."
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
          <h1>Reset your password</h1>
          <p className="register-intro">
            Enter the six-digit code we emailed you, then choose a new password.
          </p>

          {codeSent && (
            <p className="register-message register-success" role="status">
              If an account exists for {email}, a reset code is on its way.
            </p>
          )}

          <form className="register-form" onSubmit={submitReset}>
            <label htmlFor="reset-email">Email address</label>
            <input
              autoComplete="email"
              id="reset-email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />

            <label htmlFor="reset-code">Six-digit code</label>
            <input
              autoComplete="one-time-code"
              id="reset-code"
              inputMode="numeric"
              maxLength={6}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              pattern="[0-9]{6}"
              required
              value={code}
            />

            <label htmlFor="reset-password">New password</label>
            <input
              autoComplete="new-password"
              id="reset-password"
              minLength={10}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />

            <label htmlFor="reset-password-confirm">Confirm new password</label>
            <input
              autoComplete="new-password"
              id="reset-password-confirm"
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />

            {error && (
              <p className="register-message register-error" role="alert">{error}</p>
            )}

            <button className="button register-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Updating…" : "Update password"}
              {!isSubmitting && <FaArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className="register-home-link">
            <Link href={`/forgot-password?email=${encodeURIComponent(email)}`}>
              Send another code
            </Link>
            {" · "}
            <Link href="/login">Back to login</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
