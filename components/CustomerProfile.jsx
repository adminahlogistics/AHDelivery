"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaBox,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaLock,
  FaSearch,
  FaSignOutAlt,
  FaUser,
  FaWallet,
} from "react-icons/fa";

const tabs = [
  { id: "overview", label: "Overview", icon: FaBox },
  { id: "history", label: "Delivery history", icon: FaSearch },
  { id: "profile", label: "Profile details", icon: FaUser },
  { id: "security", label: "Security", icon: FaLock },
];

function Spinner({ label }) {
  return (
    <div className="customer-spinner-wrap" role="status" aria-live="polite">
      <span className="customer-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

function formatCurrency(amount, currency = "NGN") {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "Not available";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatLabel(value) {
  return typeof value === "string"
    ? value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Unknown";
}

const EMPTY_BUSINESS_PROFILE = {
  businessName: "",
  businessType: "",
  officeAddress: "",
  staffSize: "",
  businessPhone: "",
};
const BUSINESS_PROFILE_FIELDS = Object.keys(EMPTY_BUSINESS_PROFILE);

function getOnboardingProgress(profile) {
  const completedFields = BUSINESS_PROFILE_FIELDS.filter((field) =>
    profile[field]?.trim()
  ).length;
  return Math.round((completedFields / BUSINESS_PROFILE_FIELDS.length) * 100);
}

export default function CustomerProfile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [businessProfile, setBusinessProfile] = useState(EMPTY_BUSINESS_PROFILE);
  const [businessProfileMessage, setBusinessProfileMessage] = useState("");
  const [businessDetailsOpen, setBusinessDetailsOpen] = useState(true);
  const [history, setHistory] = useState({
    deliveries: [],
    page: 1,
    total: 0,
    totalPages: 0,
  });
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const loadSession = useCallback(async () => {
    setSessionLoading(true);
    setSessionError("");
    try {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Your account could not be loaded.");
      }
      if (result.authenticated && result.user?.role === "customer") {
        setUser(result.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      setSessionError(error.message || "Your account could not be loaded.");
    } finally {
      setSessionLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError("");
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);

    try {
      const response = await fetch(`/api/customer/deliveries?${params}`, {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "Your delivery history could not be loaded.");
      }
      setHistory(result);
    } catch (error) {
      setHistoryError(error.message || "Your delivery history could not be loaded.");
    } finally {
      setHistoryLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (activeTab === "history" && user) loadHistory();
  }, [activeTab, loadHistory, user]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  };

  const changeStatus = (event) => {
    setPage(1);
    setStatusFilter(event.target.value);
  };

  const updateBusinessProfileField = (event) => {
    const { name, value } = event.target;
    setBusinessProfile((current) => ({ ...current, [name]: value }));
    setBusinessProfileMessage("");
  };

  const saveBusinessProfile = (event) => {
    event.preventDefault();
    setBusinessProfileMessage("Business details saved for this session.");
  };

  const logOut = async () => {
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/session", { method: "POST" });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "Could not log out. Please try again.");
      }
      router.replace("/");
      router.refresh();
    } catch (error) {
      setLogoutError(error.message || "Could not log out. Please try again.");
      setLoggingOut(false);
    }
  };

  if (sessionLoading) {
    return <Spinner label="Loading your account…" />;
  }

  if (sessionError) {
    return (
      <section className="customer-account-state">
        <h1>We couldn’t load your account</h1>
        <p role="alert">{sessionError}</p>
        <button className="button" onClick={loadSession} type="button">
          Try again
        </button>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="customer-account-state">
        <h1>Sign in to your account</h1>
        <p>Your profile and delivery history are available after you log in.</p>
        <Link className="button" href="/login">
          Log in
        </Link>
      </section>
    );
  }

  return (
    <div className="customer-account-shell">
      <div className="customer-account-heading">
        <span className="eyebrow">CUSTOMER ACCOUNT</span>
        <h1>My account</h1>
        <p>Manage your profile, deliveries, and account security.</p>
      </div>

      <div className="customer-account-layout">
        <aside className="customer-account-sidebar">
          <div className="customer-sidebar-identity">
            <span className="customer-avatar" aria-hidden="true">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <nav className="customer-account-tabs" aria-label="Account sections" role="tablist">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                aria-controls={`customer-panel-${id}`}
                aria-selected={activeTab === id}
                className={activeTab === id ? "is-active" : ""}
                id={`customer-tab-${id}`}
                key={id}
                onClick={() => setActiveTab(id)}
                role="tab"
                type="button"
              >
                <Icon aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
          <button
            className="customer-sidebar-logout"
            disabled={loggingOut}
            onClick={logOut}
            type="button"
          >
            <FaSignOutAlt aria-hidden="true" />
            {loggingOut ? "Logging out…" : "Log out"}
          </button>
          {logoutError && <p className="customer-inline-error" role="alert">{logoutError}</p>}
        </aside>

        <section
          aria-labelledby={`customer-tab-${activeTab}`}
          className="customer-account-panel"
          id={`customer-panel-${activeTab}`}
          role="tabpanel"
        >
          {activeTab === "overview" && (
            <div className="customer-overview">
              <div className="customer-panel-heading">
                <div>
                  <span className="eyebrow">OVERVIEW</span>
                  <h2>Welcome, {user.name.split(" ")[0]}</h2>
                  <p>Your account information and delivery shortcuts.</p>
                </div>
                <Link className="button customer-primary-action" href="/#booking">
                  Send a parcel
                </Link>
              </div>
              <div className="customer-summary-grid">
                <article className="customer-summary-card">
                  <span className="customer-summary-icon"><FaWallet aria-hidden="true" /></span>
                  <small>Wallet balance</small>
                  <strong>Not available yet</strong>
                  <p>Wallet information isn’t provided by the account service.</p>
                </article>
                <article className="customer-summary-card">
                  <span className="customer-summary-icon"><FaBox aria-hidden="true" /></span>
                  <small>Delivery history</small>
                  <strong>View your deliveries</strong>
                  <p>Search your account-linked shipments by reference or recipient.</p>
                  <button className="customer-text-action" onClick={() => setActiveTab("history")} type="button">
                    Open history <FaChevronRight aria-hidden="true" />
                  </button>
                </article>
              </div>
              <div className="customer-onboarding-card">
                <div className="customer-onboarding-heading">
                  <div>
                    <strong>Vendor onboarding</strong>
                    <p>Complete your business details to finish setting up your vendor profile.</p>
                  </div>
                  <strong>{getOnboardingProgress(businessProfile)}%</strong>
                </div>
                <div
                  aria-label={`Vendor onboarding ${getOnboardingProgress(businessProfile)}% complete`}
                  aria-valuemax="100"
                  aria-valuemin="0"
                  aria-valuenow={getOnboardingProgress(businessProfile)}
                  className="customer-onboarding-track"
                  role="progressbar"
                >
                  <span style={{ width: `${getOnboardingProgress(businessProfile)}%` }} />
                </div>
                <button className="customer-text-action" onClick={() => setActiveTab("profile")} type="button">
                  Complete business profile <FaChevronRight aria-hidden="true" />
                </button>
              </div>
              <div className="customer-overview-note">
                <strong>Account details</strong>
                <span>{user.email}</span>
                <button className="customer-text-action" onClick={() => setActiveTab("profile")} type="button">
                  View profile details <FaChevronRight aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {activeTab === "history" && (
            <div className="customer-history">
              <div className="customer-panel-heading">
                <div>
                  <span className="eyebrow">YOUR SHIPMENTS</span>
                  <h2>Delivery history</h2>
                  <p>Find a shipment by reference, recipient, phone, or address.</p>
                </div>
              </div>
              <form className="customer-history-filters" onSubmit={submitSearch}>
                <label className="customer-history-search">
                  <span className="sr-only">Search delivery history</span>
                  <FaSearch aria-hidden="true" />
                  <input
                    onChange={(event) => setSearchDraft(event.target.value)}
                    placeholder="Search reference, recipient, address…"
                    value={searchDraft}
                  />
                </label>
                <label className="customer-status-select">
                  <span className="sr-only">Filter by status</span>
                  <select onChange={changeStatus} value={statusFilter}>
                    <option value="">All statuses</option>
                    {[
                      "pending_payment",
                      "paid",
                      "pending",
                      "assigned",
                      "in_transit",
                      "at_hub",
                      "completed",
                      "cancelled",
                    ].map((status) => (
                      <option key={status} value={status}>{formatLabel(status)}</option>
                    ))}
                  </select>
                </label>
                <button className="button customer-search-button" type="submit">
                  Search
                </button>
              </form>

              {historyLoading ? (
                <Spinner label="Loading delivery history…" />
              ) : historyError ? (
                <div className="customer-history-state">
                  <p role="alert">{historyError}</p>
                  <button className="button button-outline" onClick={loadHistory} type="button">
                    Try again
                  </button>
                </div>
              ) : history.deliveries.length === 0 ? (
                <div className="customer-history-state">
                  <span className="customer-empty-icon"><FaBox aria-hidden="true" /></span>
                  <h3>No deliveries found</h3>
                  <p>
                    {search || statusFilter
                      ? "Try a different search or status filter."
                      : "No deliveries are linked to your account yet. Guest bookings won’t appear here."}
                  </p>
                  <Link className="customer-text-action" href="/#booking">
                    Book a delivery <FaChevronRight aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <>
                  <div className="customer-history-count">
                    {history.total} {history.total === 1 ? "delivery" : "deliveries"}
                  </div>
                  <div className="customer-delivery-list">
                    {history.deliveries.map((delivery) => (
                      <article className="customer-delivery-card" key={delivery._id}>
                        <div className="customer-delivery-top">
                          <div>
                            <span className="customer-delivery-reference">{delivery.reference}</span>
                            <small>{formatDate(delivery.createdAt)}</small>
                          </div>
                          <span className={`customer-status-badge status-${delivery.status}`}>
                            {formatLabel(delivery.status)}
                          </span>
                        </div>
                        <div className="customer-delivery-route">
                          <span><small>Recipient</small><strong>{delivery.recipient?.name || "Not provided"}</strong></span>
                          <span><small>To</small><strong>{delivery.delivery?.address || "Address unavailable"}</strong></span>
                        </div>
                        <div className="customer-delivery-bottom">
                          <span>{formatLabel(delivery.direction)} · Payment {formatLabel(delivery.payment?.status)}</span>
                          <strong>{formatCurrency(delivery.quote?.amount, delivery.quote?.currency)}</strong>
                        </div>
                      </article>
                    ))}
                  </div>
                  <div className="customer-pagination" aria-label="Delivery history pagination">
                    <button
                      className="button button-outline"
                      disabled={page <= 1 || historyLoading}
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      type="button"
                    >
                      <FaChevronLeft aria-hidden="true" /> Previous
                    </button>
                    <span>Page {history.page} of {history.totalPages}</span>
                    <button
                      className="button button-outline"
                      disabled={page >= history.totalPages || historyLoading}
                      onClick={() => setPage((current) => current + 1)}
                      type="button"
                    >
                      Next <FaChevronRight aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <div className="customer-details">
              <div className="customer-panel-heading">
                <div>
                  <span className="eyebrow">PERSONAL INFORMATION</span>
                  <h2>Profile details</h2>
                  <p>Your account identity as provided by AH Delivery.</p>
                </div>
              </div>
              <dl className="customer-details-list">
                <div><dt>Full name</dt><dd>{user.name}</dd></div>
                <div><dt>Email address</dt><dd>{user.email}</dd></div>
                <div><dt>Account type</dt><dd>{formatLabel(user.role)}</dd></div>
                <div><dt>Customer ID</dt><dd>{user.id}</dd></div>
              </dl>
              <p className="customer-info-note">
                Editing personal details will be available when profile updates are connected to your account service.
              </p>
              <section className="customer-business-profile" aria-labelledby="customer-business-profile-title">
                <div className="customer-business-heading">
                  <div>
                    <span className="eyebrow">VENDOR ONBOARDING</span>
                    <h3 id="customer-business-profile-title">Business details</h3>
                    <p>Tell us about your business so we can complete your vendor onboarding.</p>
                  </div>
                  <div className="customer-business-heading-actions">
                    <strong>{getOnboardingProgress(businessProfile)}% complete</strong>
                    <button
                      aria-controls="customer-business-profile-content"
                      aria-expanded={businessDetailsOpen}
                      aria-label={`${businessDetailsOpen ? "Collapse" : "Expand"} business details`}
                      className="customer-business-toggle"
                      onClick={() => setBusinessDetailsOpen((current) => !current)}
                      type="button"
                    >
                      <FaChevronDown
                        aria-hidden="true"
                        className={businessDetailsOpen ? "is-open" : ""}
                      />
                    </button>
                  </div>
                </div>
                <div
                  className="customer-business-content"
                  hidden={!businessDetailsOpen}
                  id="customer-business-profile-content"
                >
                  <div
                    aria-label={`Vendor onboarding ${getOnboardingProgress(businessProfile)}% complete`}
                    aria-valuemax="100"
                    aria-valuemin="0"
                    aria-valuenow={getOnboardingProgress(businessProfile)}
                    className="customer-onboarding-track"
                    role="progressbar"
                  >
                    <span style={{ width: `${getOnboardingProgress(businessProfile)}%` }} />
                  </div>
                  <form className="customer-business-form" onSubmit={saveBusinessProfile}>
                    <label>
                      Business name
                      <input
                        autoComplete="organization"
                        maxLength={120}
                        name="businessName"
                        onChange={updateBusinessProfileField}
                        required
                        value={businessProfile.businessName}
                      />
                    </label>
                    <label>
                      Business type
                      <select
                        name="businessType"
                        onChange={updateBusinessProfileField}
                        required
                        value={businessProfile.businessType}
                      >
                        <option value="">Select business type</option>
                        <option value="sole_proprietorship">Sole proprietorship</option>
                        <option value="partnership">Partnership</option>
                        <option value="limited_company">Limited company</option>
                        <option value="nonprofit">Non-profit</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <label className="customer-business-address">
                      Office address
                      <textarea
                        autoComplete="street-address"
                        maxLength={300}
                        name="officeAddress"
                        onChange={updateBusinessProfileField}
                        required
                        rows={3}
                        value={businessProfile.officeAddress}
                      />
                    </label>
                    <label>
                      Staff size
                      <select
                        name="staffSize"
                        onChange={updateBusinessProfileField}
                        required
                        value={businessProfile.staffSize}
                      >
                        <option value="">Select staff size</option>
                        <option value="1-5">1–5 staff</option>
                        <option value="6-10">6–10 staff</option>
                        <option value="11-50">11–50 staff</option>
                        <option value="51-200">51–200 staff</option>
                        <option value="201+">201+ staff</option>
                      </select>
                    </label>
                    <label>
                      Business phone
                      <input
                        autoComplete="tel"
                        maxLength={30}
                        name="businessPhone"
                        onChange={updateBusinessProfileField}
                        required
                        type="tel"
                        value={businessProfile.businessPhone}
                      />
                    </label>
                    {businessProfileMessage && (
                      <p className="customer-business-success customer-business-feedback" role="status">
                        {businessProfileMessage}
                      </p>
                    )}
                    <button className="button customer-business-save" type="submit">
                      Save business details
                    </button>
                  </form>
                </div>
              </section>
            </div>
          )}

          {activeTab === "security" && (
            <div className="customer-security">
              <div className="customer-panel-heading">
                <div>
                  <span className="eyebrow">ACCOUNT SECURITY</span>
                  <h2>Password &amp; security</h2>
                  <p>Keep your account credentials private and secure.</p>
                </div>
              </div>
              <div className="customer-security-notice">
                <FaLock aria-hidden="true" />
                <div>
                  <strong>Password changes aren’t connected yet</strong>
                  <p>
                    Your account is managed by the AH Delivery authentication service, which does not currently provide a password-change endpoint. No password will be changed from this page.
                  </p>
                </div>
              </div>
              <fieldset className="customer-password-form" disabled>
                <label>
                  Current password
                  <input autoComplete="current-password" type="password" />
                </label>
                <label>
                  New password
                  <input autoComplete="new-password" type="password" />
                </label>
                <label>
                  Confirm new password
                  <input autoComplete="new-password" type="password" />
                </label>
                <button className="button" type="button">Update password</button>
              </fieldset>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
