"use client";

import Link from "next/link";
import { useState } from "react";
import { FaArrowRight, FaShippingFast } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";

export default function AcceptAdminInviteForm({ token }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const completeRegistration = async (event) => {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("This invitation link is missing its token. Ask your administrator for a new invitation.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/staff/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        setError("The invitation service returned an unreadable response. Please try again.");
        return;
      }

      if (!response.ok || result?.success !== true) {
        setError(
          result?.message ||
            result?.error ||
            "We couldn't complete your registration. Your invitation may have expired."
        );
        return;
      }

      setIsComplete(true);
    } catch {
      setError("We couldn't reach the invitation service. Please try again.");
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
          <span className="eyebrow">ADMIN INVITATION</span>
          {isComplete ? (
            <div className="verify-complete">
              <h1>Registration complete</h1>
              <p className="register-intro">
                Your administrator account is ready. Sign in with the email address that received this invitation.
              </p>
              <Link className="button register-submit" href="/login">
                Go to login
                <FaArrowRight aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              <h1>Complete your registration</h1>
              <p className="register-intro">
                Set a password to activate your AH Logistics administrator account.
              </p>

              {!token && (
                <p className="register-message register-error" role="alert">
                  This invitation link is missing its token. Ask your administrator for a new invitation.
                </p>
              )}

              <form className="register-form" onSubmit={completeRegistration}>
                <label htmlFor="invite-password">Create password</label>
                <input
                  autoComplete="new-password"
                  id="invite-password"
                  minLength={8}
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />

                <label htmlFor="invite-confirm-password">Confirm password</label>
                <input
                  autoComplete="new-password"
                  id="invite-confirm-password"
                  minLength={8}
                  name="confirmPassword"
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  type="password"
                  value={confirmPassword}
                />

                {error && (
                  <p className="register-message register-error" role="alert">
                    {error}
                  </p>
                )}

                <button
                  className="button register-submit"
                  disabled={isSubmitting || !token}
                  type="submit"
                >
                  {isSubmitting ? "Completing registration…" : "Complete registration"}
                  {!isSubmitting && <FaArrowRight aria-hidden="true" />}
                </button>
              </form>

              <p className="register-home-link">
                Already registered? <Link href="/login">Log in</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
