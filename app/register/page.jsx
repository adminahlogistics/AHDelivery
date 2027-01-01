"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowRight, FaShippingFast } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";
import AuthAside from "@/components/site/AuthAside";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submitRegistration = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        setError("The registration service returned an unreadable response. Please try again.");
        return;
      }

      if (!response.ok || result?.success !== true) {
        setError(
          result?.message ||
            result?.error ||
            "We couldn't create your account. Check your details and try again."
        );
        return;
      }

      if (result.emailSent !== true) {
        setError(
          result.message ||
            "Your account was created, but we couldn't send the verification code. Please contact support."
        );
        return;
      }

      router.push(
        `/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`
      );
    } catch {
      setError("We couldn't reach the registration service. Please try again.");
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
          <span className="eyebrow">WELCOME TO AH DELIVERY</span>
          <h1>Create your account</h1>
          <p className="register-intro">
            Sign up to make your delivery experience easier.
          </p>

          <form className="register-form" onSubmit={submitRegistration}>
            <label htmlFor="register-name">Full name</label>
            <input
              autoComplete="name"
              id="register-name"
              name="name"
              onChange={updateForm}
              placeholder="Your full name"
              required
              value={form.name}
            />

            <label htmlFor="register-email">Email address</label>
            <input
              autoComplete="email"
              id="register-email"
              name="email"
              onChange={updateForm}
              placeholder="you@example.com"
              required
              type="email"
              value={form.email}
            />

            <label htmlFor="register-password">Password</label>
            <input
              autoComplete="new-password"
              id="register-password"
              name="password"
              onChange={updateForm}
              placeholder="Create a password"
              required
              type="password"
              value={form.password}
            />

            <label htmlFor="register-confirm-password">Confirm password</label>
            <input
              autoComplete="new-password"
              id="register-confirm-password"
              name="confirmPassword"
              onChange={updateForm}
              placeholder="Enter your password again"
              required
              type="password"
              value={form.confirmPassword}
            />

            {error && (
              <p className="register-message register-error" role="alert">
                {error}
              </p>
            )}
            <button className="button register-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Creating account…" : "Create account"}
              {!isSubmitting && <FaArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className="register-home-link">
            Already ready to send something? <Link href="/#booking">Book a delivery</Link>
          </p>
          <p className="register-home-link register-role-link">
            Looking to ride with us? <Link href="/rider-signup">Apply as a rider</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
