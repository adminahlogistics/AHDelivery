"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaArrowRight, FaMotorcycle } from "react-icons/fa";
import LandingHeader from "@/components/LandingHeader";
import AuthAside from "@/components/site/AuthAside";

const initialForm = { name: "", email: "", phone: "", password: "" };

export default function RiderSignupPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/rider/register", {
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
            "We couldn't start your rider application. Check your details and try again."
        );
        return;
      }

      router.push(
        `/rider-verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`
      );
    } catch {
      setError("We couldn't reach the rider registration service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <LandingHeader />
      <section className="register-section has-aside">
        <AuthAside audience="rider" />
        <div className="register-card">
          <div className="register-brand-mark">
            <FaMotorcycle aria-hidden="true" />
          </div>
          <span className="eyebrow">RIDE WITH AH</span>
          <h1>Make your next move on the road.</h1>
          <p className="register-intro">
            Join the team helping parcels reach the people waiting for them.
            Create your rider account to get started.
          </p>

          <form className="register-form" onSubmit={submitApplication}>
            <label htmlFor="rider-name">Full name</label>
            <input
              autoComplete="name"
              id="rider-name"
              name="name"
              onChange={updateForm}
              placeholder="Your full name"
              required
              value={form.name}
            />

            <label htmlFor="rider-email">Email address</label>
            <input
              autoComplete="email"
              id="rider-email"
              name="email"
              onChange={updateForm}
              placeholder="you@example.com"
              required
              type="email"
              value={form.email}
            />

            <label htmlFor="rider-phone">Phone number</label>
            <input
              autoComplete="tel"
              id="rider-phone"
              name="phone"
              onChange={updateForm}
              placeholder="Your phone number"
              required
              type="tel"
              value={form.phone}
            />

            <label htmlFor="rider-password">Password</label>
            <input
              autoComplete="new-password"
              id="rider-password"
              name="password"
              onChange={updateForm}
              placeholder="Create a password"
              required
              type="password"
              value={form.password}
            />

            {error && (
              <p className="register-message register-error" role="alert">
                {error}
              </p>
            )}
            <button className="button register-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Starting application…" : "Apply to ride"}
              {!isSubmitting && <FaArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className="register-home-link">
            Sending a parcel instead? <Link href="/register">Create a customer account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
