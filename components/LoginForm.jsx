"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowRight, FaShippingFast } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";
import AuthAside from "@/components/site/AuthAside";

// Returns people to the page they were signed out of, if their account can open it.
function getLandingPage(role) {
  const next = new URLSearchParams(window.location.search).get("next") || "";
  const area =
    role === "rider" ? "/rider" : role === "customer" ? "/profile" : "/admin";
  if (next === area || next.startsWith(`${area}/`)) return next;
  return role === "rider" ? "/rider" : "/";
}

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [passwordReset, setPasswordReset] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEmail(params.get("email") || "");
    setEmailVerified(params.get("verified") === "1");
    setPasswordReset(params.get("reset") === "1");
    setSessionExpired(params.get("expired") === "1");
  }, []);

  const submitLogin = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        setError("The login service returned an unreadable response. Please try again.");
        return;
      }

      if (!response.ok || result?.success !== true || !result?.user) {
        setError(
          result?.message ||
            result?.error ||
            "We couldn't sign you in. Check your email and password and try again."
        );
        return;
      }

      router.replace(getLandingPage(result.user.role?.trim().toLowerCase()));
    } catch {
      setError("We couldn't reach the login service. Please try again.");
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
          <span className="eyebrow">WELCOME BACK</span>
          <h1>Log in to AH Delivery</h1>
          <p className="register-intro">
            Sign in to manage your account and deliveries.
          </p>

          {emailVerified && (
            <p className="register-message register-success" role="status">
              Your email is verified. Log in to continue.
            </p>
          )}
          {passwordReset && (
            <p className="register-message register-success" role="status">
              Your password has been reset. Log in with your new password.
            </p>
          )}
          {sessionExpired && (
            <p className="register-message register-error" role="status">
              Your session expired after 15 minutes of inactivity. Please sign in again.
            </p>
          )}

          <form className="register-form" onSubmit={submitLogin}>
            <label htmlFor="login-email">Email address</label>
            <input
              autoComplete="email"
              id="login-email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />

            <label htmlFor="login-password">Password</label>
            <input
              autoComplete="current-password"
              id="login-password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
            <p className="register-home-link">
              <Link href="/forgot-password">Forgot your password?</Link>
            </p>

            {error && (
              <p className="register-message register-error" role="alert">
                {error}
              </p>
            )}

            <button className="button register-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Logging in…" : "Log in"}
              {!isSubmitting && <FaArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className="register-home-link">
            New to AH Delivery? <Link href="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
