"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FaChevronDown,
  FaSignOutAlt,
  FaTimes,
  FaWallet,
} from "react-icons/fa";
import Arrow from "@/components/site/Arrow";
import Brand from "@/components/site/Brand";

const links = [
  { label: "Services", href: "/#services" },
  { label: "Check on my delivery", href: "/#track" },
  { label: "About", href: "/about" },
  { label: "FAQs", href: "/#faq" },
  { label: "For riders", href: "/rider-signup", guestOnly: true },
];

export default function LandingHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [isHidden, setIsHidden] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const accountMenuRef = useRef(null);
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

  // Slide the header away while reading down the page, and back when scrolling up.
  useEffect(() => {
    let lastY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setIsHidden(y > 300 && y > lastY && !accountMenuRef.current?.open);
      lastY = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      menuButton?.focus();
    };
  }, [isMenuOpen]);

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
    <details className="header-account-menu" ref={accountMenuRef}>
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
    <Link className="site-login" href="/login">
      Log in
    </Link>
  );

  const visibleLinks = [
    ...links.filter(({ guestOnly }) => !guestOnly || showGuestNavigation),
    ...(isCustomer ? [{ label: "Customer dashboard", href: "/profile" }] : []),
    ...(canSeeBackOffice ? [{ label: "Back office", href: "/admin" }] : []),
  ];

  return (
    <>
      <header className={`site-header${isHidden ? " is-hidden" : ""}`}>
        <div className="site-header-bar">
          <Brand />
          <nav aria-label="Main navigation">
            {visibleLinks.map(({ label, href }) => (
              <Link
                aria-current={pathname === href ? "page" : undefined}
                href={href}
                key={label}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="site-header-actions">
            {accountControl}
            <Link className="site-button is-primary" href="/#booking">
              Book a delivery <Arrow />
            </Link>
            <button
              aria-expanded={isMenuOpen}
              aria-label="Open menu"
              className="site-menu-button"
              onClick={() => setIsMenuOpen(true)}
              ref={menuButtonRef}
              type="button"
            >
              <span />
            </button>
          </div>
        </div>
        {sessionError && (
          <span className="header-session-error" role="alert">
            {sessionError}
          </span>
        )}
      </header>
      <div
        aria-label="Menu"
        aria-modal="true"
        className={`site-drawer${isMenuOpen ? " is-open" : ""}`}
        inert={!isMenuOpen}
        onClick={(event) => {
          if (event.target.closest("a")) setIsMenuOpen(false);
        }}
        role="dialog"
      >
        <button
          aria-label="Close menu"
          onClick={() => setIsMenuOpen(false)}
          ref={closeButtonRef}
          type="button"
        >
          <FaTimes aria-hidden="true" />
        </button>
        <nav aria-label="Mobile navigation">
          <Link href="/">Home</Link>
          {visibleLinks.map(({ label, href }) => (
            <Link href={href} key={label}>
              {label}
            </Link>
          ))}
          {showGuestNavigation && (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/register">Get started</Link>
            </>
          )}
        </nav>
        <Link className="site-button is-ink" href="/#booking">
          Book a delivery <Arrow />
        </Link>
      </div>
    </>
  );
}
