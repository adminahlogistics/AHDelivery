"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowRight, FaShippingFast } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
  }, []);

  const submitReset = async (event) => {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This password reset link is invalid or missing its token.");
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
        body: JSON.stringify({ token, password }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The password reset service returned an unreadable response.");
      }

      if (!response.ok || result?.success === false) {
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
      <section className="register-section">
        <div className="register-card">
          <div className="register-brand-mark">
            <FaShippingFast aria-hidden="true" />
          </div>
          <span className="eyebrow">ACCOUNT RECOVERY</span>
          <h1>Reset your password</h1>
          <p className="register-intro">
            Choose a new password for your AH Delivery account.
          </p>

          <form className="register-form" onSubmit={submitReset}>
            <label htmlFor="reset-password">New password</label>
            <input
              autoComplete="new-password"
              id="reset-password"
              minLength={8}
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
            <Link href="/login">Back to login</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
