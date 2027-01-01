"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaBell,
  FaCalendarAlt,
  FaChartLine,
  FaCheckCircle,
  FaCompass,
  FaLifeRing,
  FaMapMarkerAlt,
  FaRoute,
  FaShippingFast,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTimes,
  FaUser,
  FaWallet,
} from "react-icons/fa";
import {
  getPayerLabel,
  getPaymentStatusLabel,
  getStatusLabel,
  isAcceptedByRider,
  normalizeStatus,
} from "@/lib/deliveryStatus";
import { sessionFetch } from "@/lib/session";
import TripsChart from "@/components/rider/TripsChart";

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

const sectionTitles = Object.fromEntries(
  navigation.map(({ id, label }) => [id, label])
);

const LIVE_REFRESH_INTERVAL_MS = 15 * 1000;
const WENT_ONLINE_KEY = "ah_rider_went_online";
const SETUP_CLOSED_KEY = "ah_rider_setup_closed";
const MIN_INCIDENT_DESCRIPTION = 10;

const PERIODS = [
  ["today", "Today"],
  ["week", "Last 7 days"],
  ["month", "Last 30 days"],
  ["year", "This year"],
  ["all", "All time"],
];

const DELIVERY_FILTERS = [
  ["", "All"],
  ["assigned", "Assigned"],
  ["in_transit", "In transit"],
  ["at_hub", "At hub"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
];

async function apiRequest(url, options) {
  const response = await sessionFetch(url, options);
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || "The request could not be completed.");
  }
  return result;
}

async function saveAvailability(online) {
  const result = await apiRequest("/api/rider/availability", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ online }),
  });
  return Boolean(result.availability?.online ?? online);
}

function useApiResource(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    let requestInFlight = false;
    const load = async (showLoading = false) => {
      if (requestInFlight) return;
      requestInFlight = true;
      if (showLoading) {
        setLoading(true);
        setError("");
      }

      try {
        const result = await apiRequest(endpoint, { cache: "no-store" });
        if (active) {
          setData(result);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this information."
          );
        }
      } finally {
        requestInFlight = false;
        if (active && showLoading) setLoading(false);
      }
    };

    load(true);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, LIVE_REFRESH_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [endpoint, revision]);

  return { data, loading, error, reload };
}

function listFrom(data, keys) {
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") return "Not available";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") {
    if (typeof value.amount === "number") return value.amount.toLocaleString();
    return value.name || value.label || value.status || "Not available";
  }
  return String(value);
}

function formatMetric(value, unit = "") {
  const numericValue =
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  const formattedValue = numericValue.toLocaleString("en-NG", {
    maximumFractionDigits: unit === "km" ? 1 : 0,
  });
  return unit ? `${formattedValue} ${unit}` : formattedValue;
}

function formatDate(value) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return displayValue(value);
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return displayValue(value);
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatMoney(value) {
  return `₦${(value || 0).toLocaleString("en-NG")}`;
}

function PeriodSelect({ label, onChange, value }) {
  return (
    <label className="rider-portal-select">
      <span className="rider-portal-sr-only">{label}</span>
      <select onChange={(event) => onChange(event.target.value)} value={value}>
        {PERIODS.map(([key, text]) => (
          <option key={key} value={key}>{text}</option>
        ))}
      </select>
    </label>
  );
}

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

function ResourceFeedback({ loading, error, onRetry }) {
  if (loading) {
    return <p className="admin-booking-empty">Loading…</p>;
  }
  if (error) {
    return (
      <div>
        <p className="admin-booking-error" role="alert">{error}</p>
        {onRetry && (
          <button className="rider-portal-text-button" onClick={onRetry} type="button">
            Try again
          </button>
        )}
      </div>
    );
  }
  return null;
}

function readClosedSetup() {
  try {
    return window.localStorage.getItem(SETUP_CLOSED_KEY) || "";
  } catch {
    return "";
  }
}

function DashboardView({
  user,
  setActiveSection,
  online,
  setOnline,
  availabilityInitializing,
}) {
  const resource = useApiResource("/api/rider/dashboard");
  const onboardingResource = useApiResource("/api/rider/onboarding");
  const bookingsResource = useApiResource("/api/rider/delivery-bookings?pageSize=1");
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [actionError, setActionError] = useState("");
  const [closedSetup, setClosedSetup] = useState(readClosedSetup);
  const dashboard = resource.data?.dashboard || resource.data || {};
  const deliverySummary = bookingsResource.data?.summary;
  const onboarding =
    onboardingResource.data?.profile || onboardingResource.data?.onboarding || {};
  const onboardingProgress = Number.isFinite(onboarding.onboardingProgress)
    ? Math.max(0, Math.min(100, onboarding.onboardingProgress))
    : null;
  const onboardingMissing = Array.isArray(onboarding.missing)
    ? onboarding.missing
    : [];
  // Setup is finished once nothing is missing. A closed card stays closed until
  // the list of missing items changes.
  const setupComplete = Array.isArray(onboarding.missing)
    ? onboarding.missing.length === 0
    : onboarding.status === "active";
  const setupKey = [user.id || user.email, ...onboardingMissing].join("|");
  const showSetup =
    Boolean(onboardingResource.data) && !setupComplete && closedSetup !== setupKey;
  const closeSetup = () => {
    setClosedSetup(setupKey);
    try {
      window.localStorage.setItem(SETUP_CLOSED_KEY, setupKey);
    } catch {
      // Storage can be blocked; the card still closes for this visit.
    }
  };
  const accountStatus =
    typeof onboarding.status === "string"
      ? onboarding.status.replaceAll("_", " ")
      : "Unknown";
  const documentStatus = (document) => {
    if (!document) return "Not submitted";
    const status = document.approvalStatus || document.status;
    if (typeof status !== "string" || !status) return "Submitted";
    return status.charAt(0).toUpperCase() + status.slice(1).replaceAll("_", " ");
  };
  const metrics = [
    ["Total orders", formatMetric(deliverySummary?.orderCount)],
    ["Completed orders", formatMetric(deliverySummary?.completedOrders)],
    ["Completed trips", formatMetric(deliverySummary?.completedTrips)],
    ["Ride kilometers", formatMetric(deliverySummary?.totalKilometers, "km")],
  ];

  const toggleAvailability = async () => {
    setSavingAvailability(true);
    setActionError("");
    try {
      setOnline(await saveAvailability(!online));
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not update availability."
      );
    } finally {
      setSavingAvailability(false);
    }
  };

  const activities = listFrom(dashboard, ["recentActivity", "activities"]);
  const zone = dashboard.rider?.zone;
  const activeDelivery = dashboard.activeDelivery;
  const savedOnline = dashboard.rider?.availability?.online;

  useEffect(() => {
    if (typeof savedOnline === "boolean") setOnline(savedOnline);
  }, [resource.data, savedOnline, setOnline]);

  return (
    <>
      <section className="rider-portal-welcome">
        <div>
          <p className="admin-eyebrow">YOUR RIDER WORKSPACE</p>
          <h2>Welcome, {user.name}</h2>
          <p>Your assignments, route information, and rider activity.</p>
        </div>
        <button
          aria-pressed={online}
          className={`rider-availability-toggle${online ? " is-online" : ""}`}
          disabled={savingAvailability || availabilityInitializing}
          onClick={toggleAvailability}
          type="button"
        >
          <span className="rider-status-dot" />
          {availabilityInitializing
            ? "Connecting…"
            : savingAvailability
              ? "Updating…"
              : online
                ? "Online"
                : "Offline"}
        </button>
      </section>

      {showSetup && (
        <section
          aria-labelledby="rider-onboarding-status-title"
          className="rider-portal-card rider-onboarding-status"
        >
          <div className="rider-portal-card-heading">
            <div>
              <p className="admin-eyebrow">ACCOUNT SETUP</p>
              <h2 id="rider-onboarding-status-title">Onboarding status</h2>
            </div>
            <button
              aria-label="Close account setup"
              className="rider-setup-close"
              onClick={closeSetup}
              type="button"
            >
              <FaTimes aria-hidden="true" />
            </button>
          </div>
          <div className="rider-onboarding-status-content">
            <div className="rider-onboarding-status-summary">
              <div>
                <span>Account status</span>
                <strong>{accountStatus}</strong>
              </div>
              <div>
                <span>Profile completion</span>
                <strong>
                  {onboardingProgress === null
                    ? "Not available"
                    : `${onboardingProgress}%`}
                </strong>
              </div>
              <div>
                <span>Onboarding date</span>
                <strong>
                  {formatDate(
                    user.memberSince ||
                      onboarding.memberSince ||
                      user.createdAt ||
                      onboarding.createdAt
                  )}
                </strong>
              </div>
            </div>
            {onboardingProgress !== null && (
              <div
                aria-label={`Onboarding ${onboardingProgress}% complete`}
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={onboardingProgress}
                className="rider-onboarding-progress-track"
                role="progressbar"
              >
                <span style={{ width: `${onboardingProgress}%` }} />
              </div>
            )}
            <div className="rider-onboarding-document-status">
              <div>
                <span>Proof of address</span>
                <strong>{documentStatus(onboarding.proofOfAddress)}</strong>
              </div>
              <div>
                <span>NIN slip</span>
                <strong>{documentStatus(onboarding.ninSlip)}</strong>
              </div>
            </div>
            {onboardingMissing.length > 0 && (
              <div className="rider-onboarding-missing">
                <h3>Still needed</h3>
                <ul>
                  {onboardingMissing.map((item, index) => (
                    <li key={`${item}-${index}`}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {actionError && <p className="admin-booking-error" role="alert">{actionError}</p>}
      <ResourceFeedback
        error={resource.error}
        loading={resource.loading}
        onRetry={resource.reload}
      />
      {!resource.loading && !resource.error && (
        <>
          <ResourceFeedback
            error={bookingsResource.error}
            loading={bookingsResource.loading}
            onRetry={bookingsResource.reload}
          />
          {!bookingsResource.loading && !bookingsResource.error && (
            deliverySummary && typeof deliverySummary === "object" ? (
              <section className="rider-portal-metrics" aria-label="Delivery statistics">
                {metrics.map(([label, value]) => (
                  <article className="rider-portal-metric" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <small>Live account data</small>
                  </article>
                ))}
              </section>
            ) : (
              <p className="admin-booking-error" role="alert">
                Delivery statistics are not available in the response.
              </p>
            )
          )}

          <div className="rider-portal-dashboard-grid">
            <section className="rider-portal-card rider-portal-zone-summary">
              <div className="rider-portal-card-heading">
                <div>
                  <p className="admin-eyebrow">DELIVERY AREA</p>
                  <h2>My assigned zone</h2>
                </div>
                <FaMapMarkerAlt aria-hidden="true" />
              </div>
              {zone ? (
                <div className="rider-zone-unassigned">
                  <strong>{displayValue(zone.label || zone.hub)}</strong>
                  <p>{(zone.coveredAreas || []).join(", ")}</p>
                </div>
              ) : (
                <EmptyState title="No zone assigned">
                  An admin-managed delivery zone will appear here once assigned.
                </EmptyState>
              )}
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
              {activeDelivery ? (
                <p>
                  {activeDelivery.reference}
                  {" · "}
                  {getStatusLabel(activeDelivery.status)}
                  {activeDelivery.status === "assigned" && !activeDelivery.accepted
                    ? " · Waiting for you to accept"
                    : ""}
                </p>
              ) : (
                <EmptyState title="No active delivery">
                  Deliveries assigned to you will appear here.
                </EmptyState>
              )}
              <button
                className="rider-portal-text-button"
                onClick={() => setActiveSection("active")}
                type="button"
              >
                View active delivery <span aria-hidden="true">→</span>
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
            {activities.length ? (
              <ul className="rider-delivery-list">
                {activities.slice(0, 5).map((activity, index) => (
                  <li key={activity.id || activity._id || index}>
                    <strong>{displayValue(activity.description || activity.type)}</strong>
                    <span>{formatDateTime(activity.at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>New delivery and account activity will appear here.</EmptyState>
            )}
          </section>
        </>
      )}
    </>
  );
}

const DISTANCE_ACTIONS = ["arrive_hub", "complete", "collect_and_complete"];

function DeliveriesView({ activeOnly = false }) {
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), pageSize: "20" });
  if (activeOnly) params.set("status", "active");
  else if (filter) params.set("status", filter);
  if (search) params.set("q", search);
  const resource = useApiResource(`/api/rider/delivery-bookings?${params}`);
  const [distances, setDistances] = useState({});
  const [savingReference, setSavingReference] = useState("");
  const [actionError, setActionError] = useState("");
  const totalPages = resource.data?.pagination?.totalPages || 1;
  // A rider also sees jobs they handed over; those are history, not active.
  const bookings = listFrom(resource.data, ["bookings"]).filter(
    (booking) => !activeOnly || booking.isCurrentRider !== false
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [query]);

  const updateDelivery = async (booking, action) => {
    const reference = booking.reference || booking.id || booking._id;
    setSavingReference(String(reference));
    setActionError("");
    try {
      // The backend only completes a paid delivery, so cash is recorded first.
      const steps =
        action === "collect_and_complete"
          ? ["collect_payment", "complete"]
          : [action];
      for (const step of steps) {
        const body = { reference, action: step };
        if (DISTANCE_ACTIONS.includes(step)) {
          body.distanceKm = Number(distances[reference]);
        }
        await apiRequest("/api/rider/delivery-bookings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not update this delivery."
      );
    } finally {
      // Reload after a refusal too: the back office may have changed the job.
      resource.reload();
      setSavingReference("");
    }
  };

  const renderActions = (booking) => {
    if (booking.isCurrentRider === false) return null;
    const status = normalizeStatus(booking.status);
    const reference = booking.reference || booking.id || booking._id;
    const disabled = savingReference === String(reference);
    const distance = distances[reference] ?? "";
    const buttons = [];

    if (status === "assigned") {
      buttons.push(
        isAcceptedByRider(booking)
          ? ["start", "Start delivery"]
          : ["accept", "Accept assignment"]
      );
    } else if (status === "in_transit") {
      if (booking.currentLeg === "to_hub") {
        buttons.push(["arrive_hub", "Confirm arrival at hub"]);
      } else if (
        booking.payment?.responsibility === "recipient" &&
        booking.payment?.status === "due_on_delivery"
      ) {
        buttons.push(["collect_and_complete", "Cash received, complete delivery"]);
      } else {
        buttons.push(["complete", "Complete delivery"]);
      }
    }

    return (
      <div className="rider-delivery-actions">
        {buttons.some(([action]) => action === "collect_and_complete") && (
          <small>
            Collect {formatMoney(booking.quote?.amount)} cash from the recipient
            before completing.
          </small>
        )}
        {buttons.some(([action]) => DISTANCE_ACTIONS.includes(action)) && (
          <label>
            Distance (km)
            <input
              min="0"
              max="1000"
              onChange={(event) =>
                setDistances((current) => ({ ...current, [reference]: event.target.value }))
              }
              step="0.1"
              type="number"
              value={distance}
            />
          </label>
        )}
        {buttons.map(([action, label]) => (
          <button
            className="rider-portal-action-button"
            disabled={
              disabled ||
              (DISTANCE_ACTIONS.includes(action) &&
                (!Number.isFinite(Number(distance)) || distance === ""))
            }
            key={action}
            onClick={() => updateDelivery(booking, action)}
            type="button"
          >
            {disabled ? "Saving…" : label}
          </button>
        ))}
      </div>
    );
  };

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">DELIVERY TASKS</p>
          <h2>{activeOnly ? "Active delivery" : "My deliveries"}</h2>
          <p>Assignments and delivery history linked to your rider account.</p>
        </div>
        {!activeOnly && (
          <label className="rider-portal-search">
            <span className="rider-portal-sr-only">Search deliveries</span>
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reference"
              value={query}
            />
          </label>
        )}
      </div>
      {!activeOnly && (
        <div className="rider-filter-tabs" role="group" aria-label="Filter deliveries">
          {DELIVERY_FILTERS.map(([key, label]) => (
            <button
              aria-pressed={filter === key}
              className={filter === key ? "is-selected" : ""}
              key={label}
              onClick={() => {
                setFilter(key);
                setPage(1);
              }}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {actionError && <p className="admin-booking-error" role="alert">{actionError}</p>}
      <ResourceFeedback
        error={resource.error}
        loading={resource.loading}
        onRetry={resource.reload}
      />
      {!resource.loading && !resource.error && (
        bookings.length ? (
          <div className="rider-delivery-list">
            {bookings.map((booking) => (
              <article className="rider-delivery-item" key={booking.reference || booking.id || booking._id}>
                <div>
                  <strong>{displayValue(booking.reference || booking.id)}</strong>
                  <span>{displayValue(booking.pickup?.address)} → {displayValue(booking.delivery?.address)}</span>
                  <small>
                    {getStatusLabel(booking.status)}
                    {booking.status === "assigned"
                      ? isAcceptedByRider(booking)
                        ? " · Accepted"
                        : " · Waiting for you to accept"
                      : ""}
                    {booking.routeLegLabel ? ` · ${booking.routeLegLabel}` : ""}
                    {booking.deliveryType === "hub" && booking.hubDestination
                      ? ` · ${booking.hubDestination} hub`
                      : ""}
                    {booking.isCurrentRider === false ? " · Handed over" : ""}
                  </small>
                  <small>
                    {formatMoney(booking.quote?.amount)} ·{" "}
                    {getPayerLabel(booking.payment?.responsibility)} ·{" "}
                    {getPaymentStatusLabel(booking.payment?.status)}
                  </small>
                  {booking.isCurrentRider !== false && (
                    <small>
                      Sender: {displayValue(booking.sender?.name)}{" "}
                      <a href={`tel:${booking.sender?.phone}`}>{booking.sender?.phone}</a>
                      {" · "}Recipient: {displayValue(booking.recipient?.name)}{" "}
                      <a href={`tel:${booking.recipient?.phone}`}>{booking.recipient?.phone}</a>
                    </small>
                  )}
                </div>
                {renderActions(booking)}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState>
            {activeOnly
              ? "There are no active deliveries assigned to your account."
              : query
                ? `No delivery references match "${query}".`
                : "There are no deliveries to display."}
          </EmptyState>
        )
      )}
      {totalPages > 1 && (
        <div className="rider-filter-tabs">
          <button
            disabled={page <= 1 || resource.loading}
            onClick={() => setPage((current) => current - 1)}
            type="button"
          >
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            disabled={page >= totalPages || resource.loading}
            onClick={() => setPage((current) => current + 1)}
            type="button"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

function ZoneView() {
  const resource = useApiResource("/api/rider/zone");
  const zone = resource.data?.zone;
  const details = zone
    ? [
        ["Hub", zone.label || zone.hub],
        ["Covered areas", (zone.coveredAreas || []).join(", ")],
      ]
    : [];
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
      <ResourceFeedback error={resource.error} loading={resource.loading} onRetry={resource.reload} />
      {!resource.loading && !resource.error && (
        details.length ? (
          <div className="rider-zone-detail-grid">
            {details.map(([label, value]) => (
              <div className="rider-zone-detail" key={label}>
                <span>{label}</span>
                <strong>{displayValue(value)}</strong>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No zone assigned">
            Contact your operations admin if you expected a zone assignment.
          </EmptyState>
        )
      )}
    </section>
  );
}

function EarningsView() {
  const [period, setPeriod] = useState("month");
  const resource = useApiResource(`/api/rider/earnings?period=${encodeURIComponent(period)}`);
  const data = resource.data || {};
  const transactions = listFrom(data, ["transactions"]);
  const metrics = [
    ["Total earnings", formatMoney(data.totals?.earned)],
    ["Pending", formatMoney(data.totals?.pending)],
    ["Paid", formatMoney(data.totals?.paid)],
    ["Your share of each fare", `${data.sharePercent ?? 0}%`],
  ];

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">PAYMENTS</p>
          <h2>Earnings & payments</h2>
          <p>Rider earnings calculated from completed deliveries.</p>
        </div>
        <PeriodSelect label="Earnings period" onChange={setPeriod} value={period} />
      </div>
      <ResourceFeedback error={resource.error} loading={resource.loading} onRetry={resource.reload} />
      {!resource.loading && !resource.error && (
        <>
          <div className="rider-portal-metrics rider-portal-metrics-compact">
            {metrics.map(([label, value]) => (
              <article className="rider-portal-metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>Live account data</small>
              </article>
            ))}
          </div>
          <div className="rider-portal-subheading">
            <h3>Transaction history</h3>
            <span>Order · date · your share · payment status</span>
          </div>
          {transactions.length ? (
            <ul className="rider-delivery-list">
              {transactions.map((transaction, index) => (
                <li key={`${transaction.reference}-${transaction.leg}-${index}`}>
                  <strong>{displayValue(transaction.reference)}</strong>
                  <span>{formatDate(transaction.completedAt)} · {formatMoney(transaction.amount)} of {formatMoney(transaction.fare)} · {displayValue(transaction.status)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No earnings transactions are available for this period.</EmptyState>
          )}
        </>
      )}
    </section>
  );
}

function ScheduleView({ online, setOnline, availabilityInitializing }) {
  const resource = useApiResource("/api/rider/schedule");
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [attendanceAction, setAttendanceAction] = useState("");
  const [actionError, setActionError] = useState("");
  const shifts = listFrom(resource.data, ["shifts"]);
  const attendance = listFrom(resource.data, ["attendance"]);
  const checkedIn = Boolean(resource.data?.checkedIn);
  const latest = [...attendance].sort(
    (left, right) => new Date(right.checkInAt) - new Date(left.checkInAt)
  )[0];
  const savedOnline = resource.data?.availability?.online;

  useEffect(() => {
    if (typeof savedOnline === "boolean") setOnline(savedOnline);
  }, [resource.data, savedOnline, setOnline]);

  const updateAvailability = async () => {
    setSavingAvailability(true);
    setActionError("");
    try {
      setOnline(await saveAvailability(!online));
      resource.reload();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not update availability."
      );
    } finally {
      setSavingAvailability(false);
    }
  };

  const recordAttendance = async (action) => {
    setAttendanceAction(action);
    setActionError("");
    try {
      await apiRequest(`/api/rider/attendance/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      resource.reload();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not record attendance."
      );
    } finally {
      setAttendanceAction("");
    }
  };

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">AVAILABILITY</p>
          <h2>Work schedule</h2>
          <p>Manage dispatch availability and record attendance.</p>
        </div>
        <FaCalendarAlt aria-hidden="true" />
      </div>
      <ResourceFeedback error={resource.error} loading={resource.loading} onRetry={resource.reload} />
      {actionError && <p className="admin-booking-error" role="alert">{actionError}</p>}
      {!resource.loading && !resource.error && (
        <>
          <div className="rider-schedule-controls">
            <div>
              <strong>Availability</strong>
              <span>{online ? "Online and available for assignments" : "Offline"}</span>
            </div>
            <button
              aria-pressed={online}
              className={`rider-availability-toggle${online ? " is-online" : ""}`}
              disabled={savingAvailability || availabilityInitializing}
              onClick={updateAvailability}
              type="button"
            >
              {availabilityInitializing
                ? "Connecting…"
                : savingAvailability
                  ? "Updating…"
                  : online
                    ? "Go offline"
                    : "Go online"}
            </button>
          </div>
          <div className="rider-schedule-controls">
            <div>
              <strong>Attendance</strong>
              <span>
                {latest
                  ? `Checked in ${formatDateTime(latest.checkInAt)}${
                      latest.checkOutAt
                        ? ` · checked out ${formatDateTime(latest.checkOutAt)}`
                        : ""
                    }`
                  : "No attendance in the last 7 days"}
              </span>
            </div>
            <div className="rider-portal-form-actions">
              <button
                className="rider-portal-action-button"
                disabled={Boolean(attendanceAction) || checkedIn}
                onClick={() => recordAttendance("check-in")}
                type="button"
              >
                {attendanceAction === "check-in" ? "Recording…" : "Check in"}
              </button>
              <button
                className="rider-portal-secondary-button"
                disabled={Boolean(attendanceAction) || !checkedIn}
                onClick={() => recordAttendance("check-out")}
                type="button"
              >
                {attendanceAction === "check-out" ? "Recording…" : "Check out"}
              </button>
            </div>
          </div>
          <div className="rider-portal-subheading">
            <h3>Shifts</h3>
            <span>Assigned shifts from your rider schedule</span>
          </div>
          {shifts.length ? (
            <ul className="rider-delivery-list">
              {shifts.map((shift, index) => (
                <li key={shift.id || shift._id || index}>
                  <strong>{displayValue(shift.date || shift.day || "Shift")}</strong>
                  <span>{displayValue(shift.startTime)} - {displayValue(shift.endTime)} · {displayValue(shift.status)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No shifts are currently assigned.</EmptyState>
          )}
        </>
      )}
    </section>
  );
}

function PerformanceView() {
  const [period, setPeriod] = useState("week");
  const resource = useApiResource(`/api/rider/performance?period=${encodeURIComponent(period)}`);
  // Performance only has totals; the dated trips come with the earnings.
  const tripsResource = useApiResource(`/api/rider/earnings?period=${encodeURIComponent(period)}`);
  const data = resource.data || {};
  const metrics = [
    ["Assignments", formatMetric(data.assignments)],
    ["Deliveries completed", formatMetric(data.deliveriesCompleted)],
    ["Trips completed", formatMetric(data.tripsCompleted)],
    ["Ride kilometers", formatMetric(data.totalKilometers, "km")],
    ["Reassigned to another rider", formatMetric(data.reassignedAway)],
    [
      "Acceptance rate",
      Number.isFinite(data.acceptanceRate) ? `${data.acceptanceRate}%` : "Not available",
    ],
  ];

  return (
    <section className="rider-portal-card">
      <div className="rider-portal-section-title">
        <div>
          <p className="admin-eyebrow">SERVICE QUALITY</p>
          <h2>Performance</h2>
          <p>Performance figures are based on rider delivery records.</p>
        </div>
        <PeriodSelect label="Performance period" onChange={setPeriod} value={period} />
      </div>
      <ResourceFeedback error={resource.error} loading={resource.loading} onRetry={resource.reload} />
      {!resource.loading && !resource.error && (
        <>
          <div className="rider-portal-metrics rider-portal-metrics-compact">
            {metrics.map(([label, value]) => (
              <article className="rider-portal-metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>Live account data</small>
              </article>
            ))}
          </div>
          <ResourceFeedback
            error={tripsResource.error}
            loading={tripsResource.loading}
            onRetry={tripsResource.reload}
          />
          {!tripsResource.loading && !tripsResource.error && (
            <TripsChart
              from={tripsResource.data?.from}
              period={period}
              transactions={listFrom(tripsResource.data, ["transactions"])}
            />
          )}
          <p className="rider-portal-help-text">
            Average delivery time:{" "}
            {Number.isFinite(data.averageDeliveryMinutes)
              ? `${data.averageDeliveryMinutes} min`
              : "Not available"}
          </p>
        </>
      )}
    </section>
  );
}

function NotificationsView() {
  const resource = useApiResource("/api/rider/notifications?pageSize=50");
  const [filter, setFilter] = useState("All");
  const [savingId, setSavingId] = useState("");
  const [actionError, setActionError] = useState("");
  const notifications = listFrom(resource.data, ["notifications", "items", "data"]);
  const filtered = notifications.filter((item) => {
    const isRead = Boolean(item.readAt || item.isRead || item.read);
    return filter === "All" || (filter === "Read" ? isRead : !isRead);
  });

  const markRead = async (id) => {
    setSavingId(String(id));
    setActionError("");
    try {
      await apiRequest(`/api/rider/notifications/${encodeURIComponent(id)}/read`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      resource.reload();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not mark notification as read."
      );
    } finally {
      setSavingId("");
    }
  };

  const markAllRead = async () => {
    setSavingId("all");
    setActionError("");
    try {
      await apiRequest("/api/rider/notifications/read-all", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      resource.reload();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not mark notifications as read."
      );
    } finally {
      setSavingId("");
    }
  };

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
        <button
          className="rider-portal-text-button"
          disabled={savingId === "all" || !notifications.some((item) => !item.read && !item.isRead && !item.readAt)}
          onClick={markAllRead}
          type="button"
        >
          {savingId === "all" ? "Updating…" : "Mark all read"}
        </button>
      </div>
      {actionError && <p className="admin-booking-error" role="alert">{actionError}</p>}
      <ResourceFeedback error={resource.error} loading={resource.loading} onRetry={resource.reload} />
      {!resource.loading && !resource.error && (
        filtered.length ? (
          <ul className="rider-delivery-list">
            {filtered.map((item, index) => {
              const id = item.id || item._id;
              const isRead = Boolean(item.readAt || item.isRead || item.read);
              return (
                <li key={id || index}>
                  <div>
                    <strong>{displayValue(item.title || item.type)}</strong>
                    <span>{displayValue(item.message || item.body)}</span>
                    <small>{formatDateTime(item.createdAt)} · {isRead ? "Read" : "Unread"}</small>
                  </div>
                  {!isRead && id && (
                    <button
                      className="rider-portal-text-button"
                      disabled={savingId === String(id)}
                      onClick={() => markRead(id)}
                      type="button"
                    >
                      {savingId === String(id) ? "Updating…" : "Mark read"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState>
            {filter === "All" ? "You have no notifications." : `You have no ${filter.toLowerCase()} notifications.`}
          </EmptyState>
        )
      )}
    </section>
  );
}

function SupportView() {
  const resource = useApiResource("/api/rider/incidents");
  const [category, setCategory] = useState("Customer unavailable");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const incidents = listFrom(resource.data, ["incidents", "reports", "items", "data"]);

  const submitIncident = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await apiRequest("/api/rider/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          orderReference: reference.trim() || undefined,
          description: description.trim(),
        }),
      });
      setReference("");
      setDescription("");
      setNotice("Your incident report was submitted.");
      resource.reload();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not submit the incident report."
      );
    } finally {
      setSaving(false);
    }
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
      {error && <p className="admin-booking-error" role="alert">{error}</p>}
      {notice && <p className="rider-form-preview-message" role="status">{notice}</p>}
      <form className="rider-support-form" onSubmit={submitIncident}>
        <label>
          Incident category
          <select onChange={(event) => setCategory(event.target.value)} value={category}>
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
            minLength={MIN_INCIDENT_DESCRIPTION}
            onChange={(event) => setDescription(event.target.value)}
            required
            rows={5}
            value={description}
          />
        </label>
        <div className="rider-support-wide rider-portal-form-actions">
          <span>Use at least {MIN_INCIDENT_DESCRIPTION} characters. Reports are visible to your Admin team.</span>
          <button
            className="rider-portal-action-button"
            disabled={description.trim().length < MIN_INCIDENT_DESCRIPTION || saving}
            type="submit"
          >
            {saving ? "Submitting…" : "Submit incident"}
          </button>
        </div>
      </form>
      <div className="rider-portal-subheading">
        <h3>My incident reports</h3>
      </div>
      <ResourceFeedback error={resource.error} loading={resource.loading} onRetry={resource.reload} />
      {!resource.loading && !resource.error && (
        incidents.length ? (
          <ul className="rider-delivery-list">
            {incidents.map((incident, index) => (
              <li key={incident.reference || index}>
                <strong>{displayValue(incident.category || incident.title)}</strong>
                <span>{displayValue(incident.description || incident.message)}</span>
                <small>{incident.orderReference ? `${incident.orderReference} · ` : ""}{displayValue(incident.status)} · {formatDateTime(incident.createdAt)}</small>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>You have not submitted any incident reports.</EmptyState>
        )
      )}
    </section>
  );
}

export default function RiderDashboardContent({ user }) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(user);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [online, setOnline] = useState(false);
  const [availabilityInitializing, setAvailabilityInitializing] = useState(true);
  const [availabilityError, setAvailabilityError] = useState("");
  const [today, setToday] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [profileSyncError, setProfileSyncError] = useState("");

  useEffect(() => {
    let active = true;

    // Go online once per sign-in. Later page loads keep the saved choice, so
    // refreshing does not put a rider who went offline back online.
    const activateAvailability = async () => {
      try {
        if (window.sessionStorage.getItem(WENT_ONLINE_KEY)) return;
        const isOnline = await saveAvailability(true);
        window.sessionStorage.setItem(WENT_ONLINE_KEY, "1");
        if (active) {
          setOnline(isOnline);
          setAvailabilityError("");
        }
      } catch (error) {
        if (active) {
          setOnline(false);
          setAvailabilityError(
            error instanceof Error
              ? error.message
              : "Could not set your availability to online."
          );
        }
      } finally {
        if (active) setAvailabilityInitializing(false);
      }
    };

    activateAvailability();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    let requestInFlight = false;

    const refreshProfile = async () => {
      if (requestInFlight || document.visibilityState !== "visible") return;
      requestInFlight = true;

      try {
        const response = await sessionFetch("/api/rider/profile", { cache: "no-store" });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.success !== true) {
          throw new Error(result?.message || "Could not refresh your rider profile.");
        }

        const profile = result.profile || result.user || result.rider || result.data;
        if (!profile || typeof profile !== "object") {
          throw new Error("The rider profile response was incomplete.");
        }

        if (active) {
          setCurrentUser((current) => ({ ...current, ...profile }));
          setProfileSyncError("");
        }
      } catch (error) {
        if (active) {
          setProfileSyncError(
            error instanceof Error
              ? error.message
              : "Could not refresh your rider profile."
          );
        }
      } finally {
        requestInFlight = false;
      }
    };

    refreshProfile();
    const interval = window.setInterval(refreshProfile, LIVE_REFRESH_INTERVAL_MS);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") refreshProfile();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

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
      window.sessionStorage.removeItem(WENT_ONLINE_KEY);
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
        return <DeliveriesView activeOnly />;
      case "earnings":
        return <EarningsView />;
      case "schedule":
        return (
          <ScheduleView
            availabilityInitializing={availabilityInitializing}
            online={online}
            setOnline={setOnline}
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
            availabilityInitializing={availabilityInitializing}
            user={currentUser}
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
            <strong>{currentUser.name}</strong>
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
              {availabilityInitializing
                ? "Connecting…"
                : online
                  ? "Online"
                  : "Offline"}
            </span>
          </div>
        </header>

        <div className="rider-portal-content">
          {logoutError && <p className="rider-form-preview-message" role="alert">{logoutError}</p>}
          {profileSyncError && (
            <p className="rider-form-preview-message" role="alert">{profileSyncError}</p>
          )}
          {availabilityError && (
            <p className="admin-booking-error" role="alert">{availabilityError}</p>
          )}
          {renderSection()}
        </div>
      </main>
    </div>
  );
}
