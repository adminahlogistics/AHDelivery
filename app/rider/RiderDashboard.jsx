"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaBell,
  FaCalendarAlt,
  FaChartLine,
  FaCheckCircle,
  FaCompass,
  FaExclamationTriangle,
  FaLifeRing,
  FaMapMarkerAlt,
  FaRoute,
  FaShippingFast,
  FaSignOutAlt,
  FaTachometerAlt,
  FaUser,
  FaWallet,
} from "react-icons/fa";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt },
  { id: "deliveries", label: "My deliveries", icon: FaShippingFast },
  { id: "zone", label: "My assigned zone", icon: FaCompass },
  { id: "active", label: "Active delivery", icon: FaRoute },
  { id: "earnings", label: "Earnings & payments", icon: FaWallet },
  { id: "schedule", label: "Work schedule", icon: FaCalendarAlt },
  { id: "performance", label: "Performance", icon: FaChartLine },
  { id: "notifications", label: "Notifications", icon: FaBell },
  { id: "support", label: "Support & incidents", icon: FaLifeRing },
];

const deliveryFilters = [
  "All",
  "New assignments",
  "Accepted",
  "In progress",
  "Completed",
  "Cancelled",
  "Failed",
];

const placeholderMetrics = [
  "Today's assigned",
  "Completed today",
  "Pending deliveries",
  "Active deliveries",
  "Today's earnings",
  "Total earnings",
];

function EmptyState({ children, title = "No records to show yet" }) {
  return (
    <div className="rider-portal-empty">
      <span className="rider-portal-empty-icon" aria-hidden="true">
        <FaShippingFast />
      </span>
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}

function PreviewNotice() {
  return (
    <div className="rider-portal-preview" role="note">
      <FaExclamationTriangle aria-hidden="true" />
      <p>
        Frontend preview only. Live records and protected APIs are not connected;
        changes on this page are not saved.
      </p>
    </div>
  );
}

function DashboardView({ user, setActiveSection, online, setOnline }) {
  return (
    <>
      <section className="rider-portal-welcome">
        <div>
          <p className="admin-eyebrow">YOUR RIDER WORKSPACE</p>
          <h2>Welcome, {user.name}</h2>
          <p>
            Your assigned deliveries, route information, and rider activity will
            appear here.
          </p>
        </div>
        <button
          aria-pressed={online}
          className={`rider-availability-toggle${online ? " is-online" : ""}`}
          onClick={() => setOnline((current) => !current)}
          type="button"
        >
          <span className="rider-status-dot" />
          Preview: {online ? "Online" : "Offline"}
        </button>
      </section>

      <section className="rider-portal-metrics" aria-label="Delivery statistics">
        {placeholderMetrics.map((label) => (
          <article className="rider-portal-metric" key={label}>
            <span>{label}</span>
            <strong aria-label={`${label} unavailable`}>—</strong>
            <small>Waiting for live data</small>
          </article>
        ))}
      </section>

      <div className="rider-portal-dashboard-grid">
        <section className="rider-portal-card rider-portal-zone-summary">
          <div className="rider-portal-card-heading">
            <div>
              <p className="admin-eyebrow">DELIVERY AREA</p>
              <h2>My assigned zone</h2>
            </div>
            <FaMapMarkerAlt aria-hidden="true" />
          </div>
          <div className="rider-zone-unassigned">
            <strong>No zone assigned</strong>
            <p>
              An admin-managed delivery zone will appear here once one is
              assigned to your rider profile.
            </p>
          </div>
          <button
            className="rider-portal-text-button"
            onClick={() => setActiveSection("zone")}
            type="button"
          >
            View zone details <span aria-hidden="true">→</span>
          </button>
        </section>

        <section className="rider-portal-card">
          <div className="rider-portal-card-heading">
            <div>
              <p className="admin-eyebrow">CURRENT TASK</p>
              <h2>Active delivery</h2>
            </div>
            <FaRoute aria-hidden="true" />
          </div>
          <EmptyState title="No active delivery">
            When a delivery is assigned and accepted, its pickup and drop-off
            steps will appear here.
          </EmptyState>
          <button
            className="rider-portal-text-button"
            onClick={() => setActiveSection("deliveries")}
            type="button"
          >
            View my deliveries <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>

      <section className="rider-portal-card rider-portal-recent">
        <div className="rider-portal-card-heading">
          <div>
            <p className="admin-eyebrow">LATEST UPDATES</p>
            <h2>Recent activity</h2>
          </div>
          <FaCheckCircle aria-hidden="true" />
        </div>
        <EmptyState>
          Delivery and account activity will be shown here after the rider APIs
          are connected.
        </EmptyState>
      </section>
    </>
  );
}

function DeliveriesView() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">DELIVERY TASKS</p>
          <h2>My deliveries</h2>
          <p>Assignments and delivery history linked to your rider account.</p>
        </div>
        <label className="rider-portal-search">
          <span className="rider-portal-sr-only">Search deliveries</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search reference"
            value={query}
          />
        </label>
      </div>
      <div className="rider-filter-tabs" role="group" aria-label="Filter deliveries">
        {deliveryFilters.map((item) => (
          <button
            aria-pressed={filter === item}
            className={filter === item ? "is-selected" : ""}
            key={item}
            onClick={() => setFilter(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </div>
      <div className="rider-table-heading" aria-hidden="true">
        <span>Order</span>
        <span>Route</span>
        <span>Zone</span>
        <span>Status</span>
        <span>Action</span>
      </div>
      <EmptyState>
        {query
          ? `No delivery references match “${query}”.`
          : `There are no ${filter === "All" ? "" : `${filter.toLowerCase()} `}deliveries to display. Live assignments will load when the protected delivery API is available.`}
      </EmptyState>
    </section>
  );
}

function ZoneView() {
  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">SERVICE AREA</p>
          <h2>My assigned zone</h2>
          <p>Your service area is managed by the Admin team.</p>
        </div>
        <FaCompass aria-hidden="true" />
      </div>
      <div className="rider-zone-detail-grid">
        {[
          ["Zone name", "Not assigned"],
          ["Zone code", "—"],
          ["State", "—"],
          ["City", "—"],
          ["Covered areas", "—"],
          ["Zone status", "Unavailable"],
          ["Date assigned", "—"],
          ["Assignment eligibility", "Unavailable"],
        ].map(([label, value]) => (
          <div className="rider-zone-detail" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <p className="rider-portal-help-text">
        No zone has been assigned to your account yet. Contact your operations
        admin. Riders cannot change their own zone.
      </p>
    </section>
  );
}

function ActiveDeliveryView() {
  const steps = [
    "Assigned",
    "Accepted",
    "Arrived at pickup",
    "Package collected",
    "In transit",
    "Arrived at destination",
    "Delivered",
  ];

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">DELIVERY PROGRESS</p>
          <h2>Active delivery</h2>
          <p>Follow each step for your current delivery assignment.</p>
        </div>
        <FaRoute aria-hidden="true" />
      </div>
      <EmptyState title="No active delivery">
        There is no active assignment linked to your account.
      </EmptyState>
      <ol className="rider-delivery-timeline">
        {steps.map((step, index) => (
          <li key={step}>
            <span>{index + 1}</span>
            <strong>{step}</strong>
          </li>
        ))}
      </ol>
      <p className="rider-portal-help-text">
        Delivery status changes, navigation, customer contact, and proof of
        delivery will be enabled when the protected delivery workflow is
        connected.
      </p>
    </section>
  );
}

function EarningsView() {
  const [period, setPeriod] = useState("This month");
  const periods = ["This week", "This month", "Lifetime"];

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">PAYMENTS</p>
          <h2>Earnings & payments</h2>
          <p>Rider earnings will be calculated from completed deliveries.</p>
        </div>
        <label className="rider-portal-select">
          <span className="rider-portal-sr-only">Earnings period</span>
          <select onChange={(event) => setPeriod(event.target.value)} value={period}>
            {periods.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <div className="rider-portal-metrics rider-portal-metrics-compact">
        {["Total earnings", "Pending", "Paid", "Bonuses & deductions"].map((item) => (
          <article className="rider-portal-metric" key={item}>
            <span>{item}</span>
            <strong>—</strong>
            <small>{period} · live data unavailable</small>
          </article>
        ))}
      </div>
      <div className="rider-portal-subheading">
        <h3>Transaction history</h3>
        <span>Delivery date · order · commission · payment status</span>
      </div>
      <EmptyState>
        Earnings and bank verification details are not available until the
        payments API is connected.
      </EmptyState>
    </section>
  );
}

function ScheduleView({ online, setOnline, paused, setPaused }) {
  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">AVAILABILITY</p>
          <h2>Work schedule</h2>
          <p>Availability controls are a local preview and do not affect dispatch.</p>
        </div>
        <FaCalendarAlt aria-hidden="true" />
      </div>
      <div className="rider-schedule-controls">
        <div>
          <strong>Availability</strong>
          <span>{online ? "Preview status: online" : "Preview status: offline"}</span>
        </div>
        <button
          aria-pressed={online}
          className={`rider-availability-toggle${online ? " is-online" : ""}`}
          onClick={() => setOnline((current) => !current)}
          type="button"
        >
          {online ? "Go offline (preview)" : "Go online (preview)"}
        </button>
      </div>
      <div className="rider-schedule-controls">
        <div>
          <strong>Pause new assignments</strong>
          <span>Does not cancel accepted or active deliveries.</span>
        </div>
        <button
          aria-pressed={paused}
          className={`rider-availability-toggle${paused ? " is-paused" : ""}`}
          onClick={() => setPaused((current) => !current)}
          type="button"
        >
          {paused ? "Paused (preview)" : "Pause (preview)"}
        </button>
      </div>
      <div className="rider-portal-subheading">
        <h3>Shifts & attendance</h3>
        <span>Assigned shifts will appear here.</span>
      </div>
      <EmptyState>
        No shifts or attendance records are connected to this preview.
      </EmptyState>
    </section>
  );
}

function PerformanceView() {
  const [period, setPeriod] = useState("Weekly");
  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">SERVICE QUALITY</p>
          <h2>Performance</h2>
          <p>Performance figures will be based on rider delivery records.</p>
        </div>
        <label className="rider-portal-select">
          <span className="rider-portal-sr-only">Performance period</span>
          <select onChange={(event) => setPeriod(event.target.value)} value={period}>
            {["Daily", "Weekly", "Monthly"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="rider-portal-metrics rider-portal-metrics-compact">
        {[
          "Assigned deliveries",
          "Accepted deliveries",
          "Completed deliveries",
          "Failed deliveries",
          "Acceptance rate",
          "On-time rate",
        ].map((item) => (
          <article className="rider-portal-metric" key={item}>
            <span>{item}</span>
            <strong>—</strong>
            <small>{period} · live data unavailable</small>
          </article>
        ))}
      </div>
      <p className="rider-portal-help-text">
        Average delivery time and customer ratings will be shown when those
        records are available.
      </p>
    </section>
  );
}

function NotificationsView() {
  const [filter, setFilter] = useState("All");
  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">UPDATES</p>
          <h2>Notifications</h2>
          <p>Delivery, zone, payment, and account updates.</p>
        </div>
        <FaBell aria-hidden="true" />
      </div>
      <div className="rider-filter-tabs" role="group" aria-label="Filter notifications">
        {["All", "Unread", "Read"].map((item) => (
          <button
            aria-pressed={filter === item}
            className={filter === item ? "is-selected" : ""}
            key={item}
            onClick={() => setFilter(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </div>
      <EmptyState>
        {filter === "All"
          ? "You have no notifications."
          : `You have no ${filter.toLowerCase()} notifications.`}
      </EmptyState>
    </section>
  );
}

function SupportView() {
  const [category, setCategory] = useState("Customer unavailable");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");

  const submitIncident = (event) => {
    event.preventDefault();
    setNotice(
      "Preview only: this incident was not submitted or saved. The incident API is not connected."
    );
  };

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">HELP & SAFETY</p>
          <h2>Support & incidents</h2>
          <p>Report an issue for the Admin team to review.</p>
        </div>
        <FaLifeRing aria-hidden="true" />
      </div>
      <form className="rider-support-form" onSubmit={submitIncident}>
        <label>
          Incident category
          <select
            onChange={(event) => setCategory(event.target.value)}
            value={category}
          >
            {[
              "Customer unavailable",
              "Customer unreachable",
              "Incorrect address",
              "Merchant unavailable",
              "Merchant delay",
              "Package damaged",
              "Package missing",
              "Vehicle breakdown",
              "Accident or emergency",
              "Payment issue",
              "Other",
            ].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Related order reference
          <input
            onChange={(event) => setReference(event.target.value)}
            placeholder="Optional"
            value={reference}
          />
        </label>
        <label className="rider-support-wide">
          Description
          <textarea
            maxLength={1000}
            onChange={(event) => setDescription(event.target.value)}
            required
            rows={5}
            value={description}
          />
        </label>
        {notice && <p className="rider-form-preview-message" role="status">{notice}</p>}
        <div className="rider-support-wide rider-portal-form-actions">
          <span>Submitting is disabled until the incident API is connected.</span>
          <button disabled={!description.trim()} type="submit">Preview report</button>
        </div>
      </form>
    </section>
  );
}

const sectionTitles = Object.fromEntries(
  navigation.map(({ id, label }) => [id, label])
);

export default function RiderDashboardContent({ user }) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState("dashboard");
  const [online, setOnline] = useState(false);
  const [paused, setPaused] = useState(false);
  const [today, setToday] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date())
    );
  }, []);

  const logout = async () => {
    setIsLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/session", { method: "POST" });
      const result = await response.json();
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.message || "Could not log out. Please try again.");
      }
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Could not log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case "deliveries":
        return <DeliveriesView />;
      case "zone":
        return <ZoneView />;
      case "active":
        return <ActiveDeliveryView />;
      case "earnings":
        return <EarningsView />;
      case "schedule":
        return (
          <ScheduleView
            online={online}
            paused={paused}
            setOnline={setOnline}
            setPaused={setPaused}
          />
        );
      case "performance":
        return <PerformanceView />;
      case "notifications":
        return <NotificationsView />;
      case "support":
        return <SupportView />;
      default:
        return (
          <DashboardView
            online={online}
            setActiveSection={setActiveSection}
            setOnline={setOnline}
            user={user}
          />
        );
    }
  };

  return (
    <div className="rider-portal">
      <aside className="rider-portal-sidebar">
        <Link className="rider-portal-brand" href="/rider">
          <span className="rider-portal-brand-mark"><FaShippingFast aria-hidden="true" /></span>
          <span>AH <strong>Rider Portal</strong></span>
        </Link>

        <div className="rider-portal-user">
          <span className="rider-portal-avatar" aria-hidden="true">
            {(user.name || "R").trim().charAt(0).toUpperCase()}
          </span>
          <span>
            <strong>{user.name}</strong>
            <small>Rider account</small>
          </span>
        </div>

        <nav className="rider-portal-navigation" aria-label="Rider portal navigation">
          <span className="rider-portal-nav-caption">WORKSPACE</span>
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              aria-current={activeSection === id ? "page" : undefined}
              className={`rider-portal-nav-item${activeSection === id ? " is-active" : ""}`}
              key={id}
              onClick={() => setActiveSection(id)}
              type="button"
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <span className="rider-portal-nav-caption rider-portal-nav-account">ACCOUNT</span>
          <Link className="rider-portal-nav-item" href="/rider/profile">
            <FaUser aria-hidden="true" />
            <span>My profile</span>
          </Link>
        </nav>

        <button
          className="rider-portal-logout"
          disabled={isLoggingOut}
          onClick={logout}
          type="button"
        >
          <FaSignOutAlt aria-hidden="true" />
          {isLoggingOut ? "Signing out…" : "Sign out"}
        </button>
      </aside>

      <main className="rider-portal-main">
        <header className="rider-portal-topbar">
          <div>
            <p className="admin-eyebrow">AH DELIVERY · RIDER PORTAL</p>
            <h1>{sectionTitles[activeSection] || "Dashboard"}</h1>
          </div>
          <div className="rider-portal-topbar-meta">
            <span>{today}</span>
            <span className={`rider-online-chip${online ? " is-online" : ""}`}>
              <span className="rider-status-dot" />
              Preview {online ? "online" : "offline"}
            </span>
          </div>
        </header>

        <div className="rider-portal-content">
          <PreviewNotice />
          {logoutError && <p className="rider-form-preview-message" role="alert">{logoutError}</p>}
          {renderSection()}
        </div>
      </main>
    </div>
  );
}
