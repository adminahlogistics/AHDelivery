"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaArrowRight,
  FaChevronDown,
  FaShippingFast,
  FaSignOutAlt,
  FaWallet,
} from "react-icons/fa";

function Brand() {
  return (
    <Link className="brand" href="/" aria-label="AH Delivery home">
      <span className="brand-mark">
        <FaShippingFast aria-hidden="true" />
      </span>
      <span>
        <strong>AH</strong> Delivery
      </span>
    </Link>
  );
}

const links = [
  { label: "Services", href: "/#services" },
  { label: "About", href: "/about" },
  { label: "FAQs", href: "/#faq" },
  { label: "For riders", href: "/rider-signup" },
];

export default function LandingHeader() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/auth/session", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          if (response.status === 401) {
            if (active) {
              setUser(null);
              setSessionError("");
              router.refresh();
            }
            return;
          }
          throw new Error(result.message || "Could not check your account.");
        }
        if (active) {
          setUser(result.authenticated ? result.user : null);
          setSessionError("");
        }
      })
      .catch((error) => {
        if (active) {
          setSessionError(error.message || "Account status is unavailable.");
        }
      });

    return () => {
      active = false;
    };
  }, [router]);

  const logOut = async () => {
    setSessionError("");

    try {
      const response = await fetch("/api/auth/session", { method: "POST" });
      const result = await response.json();
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.message || "Could not log out. Please try again.");
      }
      setUser(null);
      router.refresh();
    } catch (error) {
      setSessionError(error.message || "Could not log out. Please try again.");
    }
  };

  const role = typeof user?.role === "string" ? user.role.trim().toLowerCase() : "";
  const isCustomer = role === "customer";
  const canSeeBackOffice = [
    "admin",
    "administrator",
    "operations",
    "customer support",
    "finance",
    "super admin",
    "super_admin",
  ].includes(role);
  const showGuestNavigation = !user;

  const accountControl = user ? (
    <details className="header-account-menu">
      <summary aria-label={`Account menu for ${user.name}`}>
        <span className="header-user-icon" aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="header-account-name">{user.name}</span>
        <FaChevronDown aria-hidden="true" />
      </summary>
      <div className="header-profile">
        <div className="header-profile-identity">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
          {user.role && <small>{user.role}</small>}
        </div>
        <Link className="header-profile-link" href="/profile">
          My account
        </Link>
        <div className="header-wallet">
          <FaWallet aria-hidden="true" />
          <span>
            <small>Wallet balance</small>
            <strong>Not available yet</strong>
          </span>
        </div>
        <button className="header-logout" onClick={logOut} type="button">
          <FaSignOutAlt aria-hidden="true" /> Log out
        </button>
      </div>
    </details>
  ) : (
    <div className="header-account">
      <Link className="header-login" href="/login">
        Log in
      </Link>
      <Link className="button button-small header-cta" href="/register">
        Get started <FaArrowRight aria-hidden="true" />
      </Link>
    </div>
  );

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links
            .filter(({ label }) => label !== "For riders" || showGuestNavigation)
            .map(({ label, href }) => (
              <Link href={href} key={label}>
                {label}
              </Link>
            ))}
          {isCustomer && (
            <Link className="customer-dashboard-link" href="/profile">
              Customer dashboard
            </Link>
          )}
          {canSeeBackOffice && (
            <Link className="admin-dashboard-link" href="/admin">
              Back office
            </Link>
          )}
        </nav>
        {accountControl}
        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="Mobile navigation">
            {links
              .filter(({ label }) => label !== "For riders" || showGuestNavigation)
              .map(({ label, href }) => (
                <Link href={href} key={label}>
                  {label}
                </Link>
              ))}
            {isCustomer && <Link href="/profile">Customer dashboard</Link>}
              {canSeeBackOffice && <Link href="/admin">Back office</Link>}
            <Link href="/#booking">Book a delivery</Link>
            {showGuestNavigation && (
              <>
                <Link href="/login">Log in</Link>
                <Link href="/register">Get started</Link>
              </>
            )}
          </nav>
        </details>
        {sessionError && (
          <span className="header-session-error" role="alert">
            {sessionError}
          </span>
        )}
      </div>
    </header>
  );
}
