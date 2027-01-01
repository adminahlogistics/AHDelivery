"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import RiderOnboardingWizard from "@/components/admin/RiderOnboardingWizard";
import { getRiderHubLabel } from "@/lib/riderZones";
import { sessionFetch } from "@/lib/session";

const TABS = [
  "Profile",
  "Documents",
  "Performance",
  "Active deliveries",
  "Completed deliveries",
];

const DOCUMENTS = [
  { key: "proofOfAddress", label: "Proof of address", type: "proof-of-address" },
  { key: "ninSlip", label: "NIN slip", type: "nin-slip" },
  { key: "governmentId", label: "Government ID", type: "governmentId" },
  { key: "driversLicence", label: "Driver’s licence", type: "driversLicence" },
  { key: "vehicleRegistration", label: "Vehicle registration", type: "vehicleRegistration" },
  { key: "insurance", label: "Insurance", type: "insurance" },
];

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
};

const formatStatus = (status) =>
  typeof status === "string" && status
    ? status.replaceAll("_", " ")
    : "Unknown";

const formatKilometers = (value) =>
  Number.isFinite(value)
    ? `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} km`
    : "—";

function getDeliveryKilometers(booking, riderId) {
  const distances = Array.isArray(booking.riderDistances)
    ? booking.riderDistances
    : Array.isArray(booking.riderDistanceHistory)
      ? booking.riderDistanceHistory
      : [];
  const riderDistances = distances.filter(
    (distance) =>
      (distance?.userId === riderId || distance?.riderId === riderId) &&
      Number.isFinite(distance.distanceKm)
  );
  if (!riderDistances.length) return "Not recorded";
  return formatKilometers(
    riderDistances.reduce((total, distance) => total + distance.distanceKm, 0)
  );
}

export default function RiderDetailsPage() {
  const { riderId } = useParams();
  const [profile, setProfile] = useState(null);
  const [listRecord, setListRecord] = useState(null);
  const [activeTab, setActiveTab] = useState("Profile");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [statusNotice, setStatusNotice] = useState("");
  const [riderActionBusy, setRiderActionBusy] = useState(false);
  const [deliveryResult, setDeliveryResult] = useState(null);
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [deliveryError, setDeliveryError] = useState("");
  const [wizardOpen, setWizardOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    setStatusError("");
    setProfile(null);
    setListRecord(null);
    let profileLoaded = false;
    try {
      const response = await sessionFetch(
        `/api/admin/riders/${encodeURIComponent(riderId)}`,
        { cache: "no-store" }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load rider details.");
      }

      const riderProfile = result.profile || result.rider || result.data;
      if (!riderProfile || typeof riderProfile !== "object") {
        throw new Error("The rider profile response was incomplete.");
      }
      setProfile(riderProfile);
      profileLoaded = true;

      if (riderProfile.email) {
        const params = new URLSearchParams({
          q: riderProfile.email,
          page: "1",
          pageSize: "100",
        });
        const listResponse = await sessionFetch(
          `/api/admin/riders?${params.toString()}`,
          { cache: "no-store" }
        );
        const listResult = await listResponse.json();
        if (!listResponse.ok || !listResult.success) {
          throw new Error(listResult.message || "Could not load rider status.");
        }
        if (!Array.isArray(listResult.riders)) {
          throw new Error("The rider status response was incomplete.");
        }
        const record = listResult.riders.find(
          (item) =>
            String(item.id || item._id) ===
            String(riderProfile.id || riderId)
        );
        setListRecord(record || null);
        if (!record) {
          setStatusError("Could not match the rider status record.");
        }
      } else {
        setListRecord(null);
        setStatusError("Rider status is unavailable because the profile has no email.");
      }
    } catch (loadError) {
      if (profileLoaded) {
        setStatusError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load rider status."
        );
      } else {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load rider details."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [riderId]);

  useEffect(() => {
    if (riderId) loadProfile();
  }, [loadProfile, riderId]);

  useEffect(() => {
    if (
      !riderId ||
      !["Performance", "Active deliveries", "Completed deliveries"].includes(activeTab)
    ) {
      return undefined;
    }

    let active = true;
    const loadDeliveries = async () => {
      setDeliveryLoading(true);
      setDeliveryError("");
      setDeliveryResult(null);
      try {
        const params = new URLSearchParams({ page: "1", pageSize: "20" });
        const deliveryKind =
          activeTab === "Active deliveries"
            ? "/active"
            : activeTab === "Completed deliveries"
              ? "/completed"
              : "";

        const response = await sessionFetch(
          `/api/admin/riders/${encodeURIComponent(
            riderId
          )}/deliveries${deliveryKind}?${params.toString()}`,
          { cache: "no-store" }
        );
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load rider deliveries.");
        }
        if (!Array.isArray(result.bookings)) {
          throw new Error("The rider delivery response was incomplete.");
        }
        if (activeTab === "Performance" && !result.summary) {
          throw new Error("The rider performance summary was incomplete.");
        }
        if (active) setDeliveryResult(result);
      } catch (loadError) {
        if (active) {
          setDeliveryError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load rider deliveries."
          );
        }
      } finally {
        if (active) setDeliveryLoading(false);
      }
    };

    loadDeliveries();
    return () => {
      active = false;
    };
  }, [activeTab, riderId]);

  const updateStatus = async () => {
    if (!profile || !listRecord) return;
    const nextStatus = listRecord.status === "active" ? "inactive" : "active";
    if (
      nextStatus === "inactive" &&
      !window.confirm(`Deactivate ${profile.name || "this rider"}?`)
    ) {
      return;
    }

    setRiderActionBusy(true);
    setStatusError("");
    setStatusNotice("");
    try {
      const response = await sessionFetch("/api/admin/riders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ riderId: profile.id || riderId, status: nextStatus }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update rider status.");
      }
      setListRecord((current) =>
        current ? { ...current, status: nextStatus } : current
      );
      setStatusNotice(
        nextStatus === "active" ? "Rider activated." : "Rider deactivated."
      );
    } catch (updateError) {
      setStatusError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update rider status."
      );
    } finally {
      setRiderActionBusy(false);
    }
  };

  const sendReminder = async () => {
    if (!profile) return;
    setRiderActionBusy(true);
    setStatusError("");
    setStatusNotice("");
    try {
      const response = await sessionFetch(
        `/api/admin/riders/${encodeURIComponent(profile.id || riderId)}/document-reminder`,
        { method: "POST" }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not send the rider reminder.");
      }
      const missingItems = Array.isArray(result.missing) ? result.missing : [];
      setStatusNotice(
        missingItems.length
          ? `Reminder sent. Still needed: ${missingItems.join(", ")}.`
          : "Onboarding reminder sent."
      );
    } catch (reminderError) {
      setStatusError(
        reminderError instanceof Error
          ? reminderError.message
          : "Could not send the rider reminder."
      );
    } finally {
      setRiderActionBusy(false);
    }
  };

  const rider = profile ? { ...profile, ...(listRecord || {}) } : null;
  const progress = Number.isFinite(rider?.onboardingProgress)
    ? Math.max(0, Math.min(100, rider.onboardingProgress))
    : 0;
  const emergencyContact = rider?.emergencyContact;
  const hasEmergencyContact =
    emergencyContact?.name ||
    emergencyContact?.phone ||
    emergencyContact?.relationship ||
    rider?.emergencyContactName ||
    rider?.emergencyContactPhone;
  const missingItems = Array.isArray(rider?.missing) ? rider.missing : [];

  return (
    <main className="admin-content rider-detail-page">
      <Link className="customer-back-link" href="/admin/riders">
        <span aria-hidden="true">←</span>
        Back to Riders
      </Link>

      {error && <p className="admin-booking-error" role="alert">{error}</p>}
      {loading ? (
        <p className="admin-booking-empty">Loading rider details…</p>
      ) : rider ? (
        <section className="customer-detail-panel rider-detail-panel">
          <div className="rider-detail-heading">
            <div className="rider-detail-title">
              <span className="admin-customer-avatar" aria-hidden="true">
                {(rider.name || "R").charAt(0).toUpperCase()}
              </span>
              <div>
                <div className="customer-detail-header">
                  <h1>{rider.name || "Unnamed rider"}</h1>
                  {rider.status && (
                    <span
                      className={`customer-detail-status ${
                        rider.status !== "active" ? "customer-detail-status-blocked" : ""
                      }`}
                    >
                      {formatStatus(rider.status)}
                    </span>
                  )}
                </div>
                <p className="rider-detail-subtitle">
                  {rider.email || "No email"} · {rider.phone || "No phone"}
                </p>
              </div>
            </div>
            <div className="rider-detail-actions">
              <button
                className="rider-detail-action"
                disabled={riderActionBusy}
                onClick={() => setWizardOpen(true)}
                type="button"
              >
                Edit profile
              </button>
              <button
                className="rider-detail-action"
                disabled={riderActionBusy}
                onClick={sendReminder}
                type="button"
              >
                Send onboarding reminder
              </button>
              <button
                className={`rider-detail-action ${
                  rider.status === "active" ? "rider-detail-action-muted" : ""
                }`}
                disabled={riderActionBusy || !listRecord?.status}
                onClick={updateStatus}
                type="button"
              >
                {riderActionBusy
                  ? "Working…"
                  : rider.status === "active"
                    ? "Deactivate rider"
                    : "Activate rider"}
              </button>
            </div>
          </div>

          {statusError && <p className="admin-booking-error" role="alert">{statusError}</p>}
          {statusNotice && <p className="admin-user-notice" role="status">{statusNotice}</p>}
          {statusError && !listRecord && (
            <p className="rider-detail-status-note">
              Status actions are unavailable until the rider status can be loaded.
            </p>
          )}

          <div className="customer-detail-tabs">
            <div
              className="customer-detail-tab-list rider-detail-tab-list"
              role="tablist"
              aria-label="Rider profile sections"
            >
              {TABS.map((tab) => (
                <button
                  aria-selected={activeTab === tab}
                  className={`customer-detail-tab ${
                    activeTab === tab ? "customer-detail-tab-active" : ""
                  }`}
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  role="tab"
                  type="button"
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "Profile" ? (
            <div className="customer-detail-section" role="tabpanel">
              <div className="rider-detail-progress-card">
                <div className="rider-detail-progress-heading">
                  <div>
                    <h2>Onboarding progress</h2>
                    <p>
                      {progress}% complete
                      {missingItems.length
                        ? ` · ${missingItems.length} item${missingItems.length === 1 ? "" : "s"} outstanding`
                        : ""}
                    </p>
                  </div>
                  <strong>{progress}%</strong>
                </div>
                <div
                  aria-label={`Onboarding ${progress}% complete`}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={progress}
                  className="rider-progress-track"
                  role="progressbar"
                >
                  <span style={{ width: `${progress}%` }} />
                </div>
              </div>

              {missingItems.length > 0 && (
                <p className="rider-detail-missing">
                  Still needed: {missingItems.join(", ")}
                </p>
              )}

              <h2 className="rider-detail-section-title">Personal details</h2>
              <div className="customer-profile-fields rider-profile-fields">
                <div className="customer-detail-field">
                  <span>Full name</span><strong>{rider.name || "—"}</strong>
                </div>
                <div className="customer-detail-field">
                  <span>Email address</span><strong>{rider.email || "—"}</strong>
                </div>
                <div className="customer-detail-field">
                  <span>Phone number</span><strong>{rider.phone || "—"}</strong>
                </div>
                <div className="customer-detail-field">
                  <span>Home address</span><strong>{rider.address || "—"}</strong>
                </div>
                <div className="customer-detail-field">
                  <span>Assigned hub</span><strong>{getRiderHubLabel(rider.zone)}</strong>
                </div>
                <div className="customer-detail-field">
                  <span>Availability</span>
                  <strong>
                    {typeof rider.availability?.online === "boolean"
                      ? rider.availability.online ? "Online" : "Offline"
                      : "Not reported"}
                    {rider.availability?.assignmentsPaused ? " · Assignments paused" : ""}
                  </strong>
                </div>
                <div className="customer-detail-field">
                  <span>Email verification</span>
                  <strong>
                    {rider.emailVerified === true
                      ? "Verified"
                      : rider.emailVerified === false ? "Pending" : "Unknown"}
                  </strong>
                </div>
                <div className="customer-detail-field">
                  <span>Member since</span>
                  <strong>
                    {formatDate(rider.memberSince || rider.joinedAt || rider.createdAt)}
                  </strong>
                </div>
                <div className="customer-detail-field">
                  <span>BVN</span>
                  <strong>
                    {rider.hasBvn
                      ? `Saved · ending ${rider.bvnLastFour || "—"}`
                      : "Not provided"}
                  </strong>
                </div>
                <div className="customer-detail-field">
                  <span>NIN</span>
                  <strong>
                    {rider.hasNin
                      ? `Saved · ending ${rider.ninLastFour || "—"}`
                      : "Not provided"}
                  </strong>
                </div>
                <div className="customer-detail-field">
                  <span>Account</span>
                  <strong>
                    {rider.hasAccount === true
                      ? "Created"
                      : rider.hasAccount === false ? "Invitation pending" : "Unknown"}
                  </strong>
                </div>
              </div>

              {hasEmergencyContact && (
                <>
                  <h2 className="rider-detail-section-title">Emergency contact</h2>
                  <div className="customer-profile-fields rider-profile-fields">
                    <div className="customer-detail-field">
                      <span>Name</span>
                      <strong>
                        {emergencyContact?.name ||
                          rider.emergencyContactName ||
                          "—"}
                      </strong>
                    </div>
                    <div className="customer-detail-field">
                      <span>Phone number</span>
                      <strong>
                        {emergencyContact?.phone ||
                          rider.emergencyContactPhone ||
                          "—"}
                      </strong>
                    </div>
                    <div className="customer-detail-field">
                      <span>Relationship</span>
                      <strong>{emergencyContact?.relationship || "—"}</strong>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : activeTab === "Documents" ? (
            <div className="customer-detail-section" role="tabpanel">
              <h2>Rider documents</h2>
              <div className="rider-document-list">
                {DOCUMENTS.map((document) => {
                  const file = rider.documents?.[document.key] || rider[document.key];
                  const documentStatus = file?.approvalStatus || file?.status;
                  return (
                    <article className="rider-document-card" key={document.key}>
                      <div className="rider-document-card-heading">
                        <div>
                          <strong>{document.label}</strong>
                          <span>{file?.fileName || "No document submitted"}</span>
                        </div>
                        <span
                          className={`rider-document-badge ${
                            typeof documentStatus === "string" && documentStatus
                              ? `rider-document-badge-${documentStatus
                                  .toLowerCase()
                                  .replace(/[^a-z0-9-]+/g, "-")}`
                              : ""
                          }`}
                        >
                          {documentStatus
                            ? formatStatus(documentStatus)
                            : "Not provided"}
                        </span>
                      </div>
                      {file && (
                        <div className="rider-document-card-meta">
                          <span>Submitted {formatDate(file.submittedAt)}</span>
                          {file.reviewNote && <span>Review note: {file.reviewNote}</span>}
                          <a
                            href={`/api/admin/riders/${encodeURIComponent(
                              rider.id || riderId
                            )}/documents/${document.type}`}
                          >
                            Download document
                          </a>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="customer-detail-section" role="tabpanel">
              {deliveryError && (
                <p className="admin-booking-error" role="alert">{deliveryError}</p>
              )}
              {deliveryLoading ? (
                <p className="admin-booking-empty">Loading rider performance…</p>
              ) : deliveryResult ? (
                activeTab === "Performance" ? (
                  <>
                    <div className="rider-performance-grid">
                      {[
                        ["Orders", deliveryResult.summary.orderCount],
                        ["Completed orders", deliveryResult.summary.completedOrders],
                        ["Completed trips", deliveryResult.summary.completedTrips],
                        ["Distance travelled", formatKilometers(deliveryResult.summary.totalKilometers)],
                      ].map(([label, value]) => (
                        <div className="rider-performance-card" key={label}>
                          <span>{label}</span>
                          <strong>
                            {Number.isFinite(value) ? value.toLocaleString() : value ?? "—"}
                          </strong>
                        </div>
                      ))}
                    </div>
                    <div className="rider-performance-history-heading">
                      <div>
                        <h2>Recent deliveries</h2>
                        <p>
                          {deliveryResult.pagination?.total ??
                            deliveryResult.bookings.length}{" "}
                          deliveries in the record
                        </p>
                      </div>
                    </div>
                    <DeliveryList
                      bookings={deliveryResult.bookings}
                      emptyMessage="No delivery history is available."
                      riderId={rider.id || riderId}
                    />
                  </>
                ) : (
                  <DeliveryList
                    bookings={deliveryResult.bookings}
                    emptyMessage={
                      activeTab === "Active deliveries"
                        ? "This rider has no active deliveries."
                        : "No completed deliveries are available."
                    }
                    riderId={rider.id || riderId}
                  />
                )
              ) : !deliveryError ? (
                <p className="admin-booking-empty">No rider delivery data is available.</p>
              ) : null}
            </div>
          )}

          {wizardOpen && (
            <RiderOnboardingWizard
              onClose={() => {
                setWizardOpen(false);
                loadProfile();
              }}
              onSaved={(updatedRider) => {
                setProfile((current) =>
                  current ? { ...current, ...updatedRider } : updatedRider
                );
                setListRecord((current) =>
                  current ? { ...current, ...updatedRider } : current
                );
              }}
              riderId={rider.id || riderId}
            />
          )}
        </section>
      ) : (
        !error && <p className="admin-booking-empty">Rider profile not found.</p>
      )}
    </main>
  );
}

function DeliveryList({ bookings, emptyMessage, riderId }) {
  if (!bookings.length) {
    return <p className="admin-booking-empty">{emptyMessage}</p>;
  }

  return (
    <div className="rider-delivery-list">
      {bookings.map((booking) => (
        <article className="rider-delivery-card" key={booking.reference}>
          <div className="rider-delivery-card-heading">
            <strong>{booking.reference || "Delivery"}</strong>
            <span className="rider-delivery-status">{formatStatus(booking.status)}</span>
          </div>
          <div className="rider-delivery-card-details">
            <div>
              <span>Pickup</span>
              <strong>{booking.pickup?.address || "—"}</strong>
            </div>
            <div>
              <span>Destination</span>
              <strong>{booking.delivery?.address || "—"}</strong>
            </div>
            <div>
              <span>Customer</span>
              <strong>
                {booking.sender?.name || booking.recipient?.name || "—"}
              </strong>
            </div>
            <div>
              <span>Rider distance</span>
              <strong>{getDeliveryKilometers(booking, riderId)}</strong>
            </div>
            <div>
              <span>{booking.status === "completed" ? "Completed" : "Created"}</span>
              <strong>{formatDate(booking.completedAt || booking.createdAt)}</strong>
            </div>
          </div>
          {booking.routeLegLabel && (
            <span className="rider-delivery-route">{booking.routeLegLabel}</span>
          )}
        </article>
      ))}
    </div>
  );
}
