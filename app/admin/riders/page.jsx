"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FaEllipsisV, FaSearch, FaUserPlus } from "react-icons/fa";
import RiderOnboardingWizard from "@/components/admin/RiderOnboardingWizard";
import { getRiderHub, getRiderHubLabel, RIDER_HUBS } from "@/lib/riderZones";
import { sessionFetch } from "@/lib/session";

export default function AdminRidersPage() {
  const [riders, setRiders] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [zone, setZone] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [counts, setCounts] = useState({ active: 0, inactive: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardRiderId, setWizardRiderId] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [inviteNotice, setInviteNotice] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [riderInvites, setRiderInvites] = useState([]);
  const [zoneDrafts, setZoneDrafts] = useState({});
  const [zoneCoverage, setZoneCoverage] = useState({});
  const [zoneErrors, setZoneErrors] = useState({});
  const [zoneSavingId, setZoneSavingId] = useState("");
  const [openMenuRiderId, setOpenMenuRiderId] = useState("");
  const [riderActionId, setRiderActionId] = useState("");
  const [riderActionError, setRiderActionError] = useState("");
  const [riderActionNotice, setRiderActionNotice] = useState("");

  const loadRiders = useCallback(async (isActive = () => true) => {
    setLoading(true);
    setLoadingError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (query) params.set("q", query);
      if (status) params.set("status", status);
      if (zone) params.set("zone", zone);

      const response = await sessionFetch(`/api/admin/riders?${params.toString()}`, {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load rider accounts.");
      }
      if (!Array.isArray(result.riders)) {
        throw new Error("The rider list response was incomplete.");
      }
      if (
        !result.counts ||
        !Number.isFinite(result.counts.active) ||
        !Number.isFinite(result.counts.inactive) ||
        !result.pagination ||
        !Number.isFinite(result.pagination.page) ||
        !Number.isFinite(result.pagination.pageSize) ||
        !Number.isFinite(result.pagination.total) ||
        !Number.isFinite(result.pagination.totalPages)
      ) {
        throw new Error("The rider counts or pagination response was incomplete.");
      }
      if (isActive()) {
        setRiders(
          result.riders.map((rider) => ({
            ...rider,
            id: rider.id || rider._id,
            zone: getRiderHub(rider.zone),
            onboardingProgress: rider.onboardingProgress ?? 0,
          }))
        );
        setCounts(result.counts);
        setPagination(result.pagination);
      }
    } catch (error) {
      if (isActive()) {
        setLoadingError(
          error instanceof Error ? error.message : "Could not load rider accounts."
        );
      }
    } finally {
      if (isActive()) setLoading(false);
    }
  }, [page, pageSize, query, status, zone]);

  useEffect(() => {
    let active = true;
    loadRiders(() => active);
    return () => {
      active = false;
    };
  }, [loadRiders]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const updateSavedRider = (updatedRider) => {
    setRiders((current) => {
      const exists = current.some((rider) => rider.id === updatedRider.id);
      if (exists) {
        return current.map((rider) =>
          rider.id === updatedRider.id ? { ...rider, ...updatedRider } : rider
        );
      }
      return [...current, updatedRider].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    });
  };

  const saveRiderZone = async (rider) => {
    const hub = Object.prototype.hasOwnProperty.call(zoneDrafts, rider.id)
      ? zoneDrafts[rider.id]
      : getRiderHub(rider.zone);
    if (hub === getRiderHub(rider.zone)) return;

    setZoneSavingId(rider.id);
    setZoneErrors((current) => ({ ...current, [rider.id]: "" }));
    try {
      const response = await sessionFetch(
        `/api/admin/riders/${encodeURIComponent(rider.id)}/zone`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ zone: hub || null }),
        }
      );
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.message || "Could not update this rider's hub.");
      }

      if (
        hub &&
        (!result.zone ||
          getRiderHub(result.zone) !== hub ||
          !Array.isArray(result.zone.coveredAreas))
      ) {
        throw new Error("The hub assignment response was incomplete.");
      }

      const savedHub = hub ? getRiderHub(result.zone) : "";
      setRiders((current) =>
        current.map((item) =>
          item.id === rider.id ? { ...item, zone: savedHub } : item
        )
      );
      setZoneDrafts((current) => ({ ...current, [rider.id]: savedHub }));
      setZoneCoverage((current) => ({
        ...current,
        [rider.id]: Array.isArray(result.zone?.coveredAreas)
          ? result.zone.coveredAreas
          : [],
      }));
      await loadRiders();
    } catch (error) {
      setZoneErrors((current) => ({
        ...current,
        [rider.id]:
          error instanceof Error
            ? error.message
            : "Could not update this rider's hub.",
      }));
    } finally {
      setZoneSavingId("");
    }
  };

  const updateRiderStatus = async (rider) => {
    setRiderActionId(rider.id);
    setRiderActionError("");
    setRiderActionNotice("");
    try {
      const response = await sessionFetch("/api/admin/riders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          riderId: rider.id,
          status: rider.status === "active" ? "inactive" : "active",
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update rider status.");
      }

      setOpenMenuRiderId("");
      await loadRiders();
    } catch (error) {
      setRiderActionError(
        error instanceof Error ? error.message : "Could not update rider status."
      );
    } finally {
      setRiderActionId("");
    }
  };

  const sendRiderReminder = async (rider) => {
    setRiderActionId(rider.id);
    setRiderActionError("");
    setRiderActionNotice("");
    try {
      const response = await sessionFetch(
        `/api/admin/riders/${encodeURIComponent(rider.id)}/document-reminder`,
        { method: "POST" }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not send the rider reminder.");
      }

      const missingItems = Array.isArray(result.missing) ? result.missing : [];
      setRiderActionNotice(
        missingItems.length
          ? `Reminder sent to ${rider.name || "the rider"}. Still needed: ${missingItems.join(", ")}.`
          : `Onboarding reminder sent to ${rider.name || "the rider"}.`
      );
      setOpenMenuRiderId("");
    } catch (error) {
      setRiderActionError(
        error instanceof Error ? error.message : "Could not send the rider reminder."
      );
    } finally {
      setRiderActionId("");
    }
  };

  const inviteRider = async (event) => {
    event.preventDefault();
    setInviteError("");
    setInviteNotice("");

    const normalizedEmail = inviteEmail.trim().toLowerCase();
    setIsInviting(true);
    try {
      const response = await sessionFetch("/api/admin/riders/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      const responseText = await response.text();
      let result;
      if (responseText) {
        try {
          result = JSON.parse(responseText);
        } catch {
          if (!response.ok) {
            throw new Error("The rider invitation service returned an invalid response.");
          }
        }
      }

      if (!response.ok || result?.success !== true) {
        throw new Error(
          typeof result?.message === "string"
            ? result.message
            : "Could not send the rider invitation."
        );
      }

      setRiderInvites((current) => [
        { email: normalizedEmail, message: result.message || "Invite sent." },
        ...current.filter((invite) => invite.email !== normalizedEmail),
      ]);
      setInviteEmail("");
      setInviteOpen(false);
      setInviteNotice(result.message || `Invite sent to ${normalizedEmail}.`);
    } catch (error) {
      setInviteError(
        error instanceof Error ? error.message : "Could not send the rider invitation."
      );
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <main className="admin-content">
      <header className="admin-topbar">
        <div className="admin-topbar-spacer" />
        <span className="admin-live-indicator">
          <span />
          Rider management
        </span>
      </header>

      <section className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">PEOPLE</p>
          <h1>Riders</h1>
          <p className="admin-heading-description">
            Manage your riders and track onboarding progress.
          </p>
        </div>
        <div className="rider-heading-actions">
          <button
            className="admin-action-button rider-onboard-trigger"
            onClick={() => {
              setInviteOpen((current) => !current);
              setInviteError("");
              setInviteNotice("");
            }}
            type="button"
          >
            <FaUserPlus aria-hidden="true" />
            Invite a rider
          </button>
        </div>
      </section>

      {inviteNotice && <p className="admin-user-notice" role="status">{inviteNotice}</p>}

      {inviteOpen && (
        <section className="admin-user-form-card rider-invite-card" aria-labelledby="rider-invite-title">
          <div className="admin-user-form-heading">
            <div>
              <p className="admin-eyebrow">RIDER INVITATION</p>
              <h2 id="rider-invite-title">Invite a rider</h2>
              <p>Send an onboarding invitation to the rider’s email address.</p>
            </div>
          </div>
          <form className="rider-invite-form" onSubmit={inviteRider}>
            <label>
              Email address
              <input
                autoComplete="email"
                onChange={(event) => setInviteEmail(event.target.value)}
                required
                type="email"
                value={inviteEmail}
              />
            </label>
            {inviteError && (
              <p className="admin-user-form-error" role="alert">{inviteError}</p>
            )}
            <div className="admin-user-form-actions">
              <button
                className="admin-user-cancel"
                onClick={() => {
                  setInviteOpen(false);
                  setInviteError("");
                }}
                type="button"
              >
                Cancel
              </button>
              <button className="admin-action-button" disabled={isInviting} type="submit">
                {isInviting ? "Sending…" : "Send invitation"}
              </button>
            </div>
          </form>
        </section>
      )}

      {wizardOpen && (
        <RiderOnboardingWizard
          key={wizardRiderId || "new"}
          onClose={() => {
            setWizardOpen(false);
            setWizardRiderId("");
          }}
          onSaved={updateSavedRider}
          riderId={wizardRiderId}
        />
      )}

      <section className="admin-orders-section" aria-labelledby="rider-list-title">
        <div className="admin-orders-heading">
          <div>
            <h2 id="rider-list-title">Rider accounts</h2>
            <p>
              {loading
                ? "Loading rider profiles…"
                : `${pagination.total} matching riders · ${counts.active} active · ${counts.inactive} inactive overall`}
            </p>
          </div>
        </div>
        <div className="rider-list-toolbar">
          <label className="admin-search">
            <FaSearch aria-hidden="true" />
            <input
              aria-label="Search riders by name, email or phone"
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, email or phone"
              type="search"
              value={searchInput}
            />
          </label>
          <label>
            <span>Status</span>
            <select
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
              value={status}
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <label>
            <span>Zone</span>
            <select
              onChange={(event) => {
                setPage(1);
                setZone(event.target.value);
              }}
              value={zone}
            >
              <option value="">All zones</option>
              {RIDER_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>{hub.label}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Per page</span>
            <select
              onChange={(event) => {
                setPage(1);
                setPageSize(Number(event.target.value));
              }}
              value={pageSize}
            >
              {[10, 20, 50, 100].map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
        </div>
        {loadingError ? (
          <p className="admin-booking-error" role="alert">{loadingError}</p>
        ) : riders.length ? (
          <>
            {riderActionError && (
              <p className="admin-booking-error" role="alert">{riderActionError}</p>
            )}
            {riderActionNotice && (
              <p className="admin-user-notice" role="status">{riderActionNotice}</p>
            )}
            <div className="rider-list">
              {riders.map((rider) => (
              <article className="rider-list-item" key={rider.id}>
                <span className="admin-customer-avatar" aria-hidden="true">
                  {(rider.name || "R").charAt(0).toUpperCase()}
                </span>
                <div className="rider-list-details">
                  <Link
                    className="rider-profile-link"
                    href={`/admin/riders/${encodeURIComponent(rider.id)}`}
                  >
                    {rider.name || "Unnamed rider"}
                  </Link>
                  <span>{rider.email}</span>
                  <div className="rider-list-meta">
                    <span>Assigned hub: {getRiderHubLabel(rider.zone)}</span>
                    <span>
                      Email: {rider.emailVerified === true
                        ? "Verified"
                        : rider.emailVerified === false
                          ? "Pending"
                          : "Unknown"}
                    </span>
                    <span>
                      Availability: {typeof rider.availability?.online === "boolean"
                        ? rider.availability.online ? "Online" : "Offline"
                        : "Not reported"}
                    </span>
                    {rider.availability?.assignmentsPaused && (
                      <span>Assignments paused</span>
                    )}
                  </div>
                  <div className="rider-zone-assignment">
                    <label htmlFor={`rider-zone-${rider.id}`}>Assign or reassign hub</label>
                    <div className="rider-zone-assignment-controls">
                      <select
                        disabled={loading || Boolean(zoneSavingId)}
                        id={`rider-zone-${rider.id}`}
                        onChange={(event) => {
                          setZoneDrafts((current) => ({
                            ...current,
                            [rider.id]: event.target.value,
                          }));
                          setZoneErrors((current) => ({ ...current, [rider.id]: "" }));
                        }}
                        value={zoneDrafts[rider.id] ?? getRiderHub(rider.zone)}
                      >
                        <option value="">Unassigned</option>
                        {RIDER_HUBS.map((hub) => (
                          <option key={hub.id} value={hub.id}>{hub.label}</option>
                        ))}
                      </select>
                      <button
                        className="rider-list-action"
                        disabled={
                          loading ||
                          Boolean(zoneSavingId) ||
                          (zoneDrafts[rider.id] ?? getRiderHub(rider.zone)) ===
                            getRiderHub(rider.zone)
                        }
                        onClick={() => saveRiderZone(rider)}
                        type="button"
                      >
                        {zoneSavingId === rider.id
                          ? "Saving…"
                          : getRiderHub(rider.zone)
                            ? "Reassign hub"
                            : "Assign hub"}
                      </button>
                    </div>
                    {zoneErrors[rider.id] && (
                      <span className="rider-zone-error" role="alert">
                        {zoneErrors[rider.id]}
                      </span>
                    )}
                    {zoneCoverage[rider.id]?.length > 0 && (
                      <span className="rider-zone-coverage">
                        Covered areas: {zoneCoverage[rider.id].join(", ")}
                      </span>
                    )}
                  </div>
                  <div className="rider-progress">
                    <div className="rider-progress-label">
                      <span>Onboarding</span>
                      <strong>{rider.onboardingProgress}%</strong>
                    </div>
                    <div
                      aria-label={`Onboarding ${rider.onboardingProgress}% complete`}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={rider.onboardingProgress}
                      className="rider-progress-track"
                      role="progressbar"
                    >
                      <span style={{ width: `${rider.onboardingProgress}%` }} />
                    </div>
                  </div>
                </div>
                <span className="rider-list-phone">
                  {rider.phone || "No phone"}
                </span>
                <span className="rider-invitation-status">
                  {rider.status === "active" ? "Active" : "Inactive"}
                  {rider.hasAccount === false ? " · Invite pending" : ""}
                </span>
                <div className="rider-row-menu-wrap">
                  <button
                    aria-expanded={openMenuRiderId === rider.id}
                    aria-haspopup="menu"
                    aria-label={`More actions for ${rider.name || "rider"}`}
                    className="rider-row-menu-button"
                    disabled={riderActionId === rider.id}
                    onClick={() =>
                      setOpenMenuRiderId((current) =>
                        current === rider.id ? "" : rider.id
                      )
                    }
                    type="button"
                  >
                    <FaEllipsisV aria-hidden="true" />
                  </button>
                  {openMenuRiderId === rider.id && (
                    <div className="rider-row-action-menu" role="menu">
                      <Link
                        href={`/admin/riders/${encodeURIComponent(rider.id)}`}
                        onClick={() => setOpenMenuRiderId("")}
                        role="menuitem"
                      >
                        View profile &amp; performance
                      </Link>
                      <button
                        onClick={() => {
                          setWizardRiderId(rider.id);
                          setWizardOpen(true);
                          setOpenMenuRiderId("");
                        }}
                        role="menuitem"
                        type="button"
                      >
                        {rider.onboardingProgress < 100
                          ? "Continue onboarding"
                          : "Edit profile"}
                      </button>
                      <button
                        disabled={riderActionId === rider.id}
                        onClick={() => sendRiderReminder(rider)}
                        role="menuitem"
                        type="button"
                      >
                        Send onboarding reminder
                      </button>
                      <button
                        className="rider-row-action-danger"
                        disabled={riderActionId === rider.id}
                        onClick={() => updateRiderStatus(rider)}
                        role="menuitem"
                        type="button"
                      >
                        {rider.status === "active" ? "Deactivate rider" : "Activate rider"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
              ))}
            </div>
          </>
        ) : (
          !loading && <p className="admin-booking-empty">
            {query || status || zone
              ? "No riders match these search and filter settings."
              : "No riders yet. Use “Invite a rider” to send your first onboarding invitation."}
          </p>
        )}
        {!loading && !loadingError && pagination.total > 0 && (
          <div className="rider-list-pagination">
            <span>
              Showing {(page - 1) * pageSize + 1}-
              {Math.min(page * pageSize, pagination.total)} of {pagination.total}
            </span>
            <div>
              <button
                className="admin-action-button"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                type="button"
              >
                Previous
              </button>
              <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span>
              <button
                className="admin-action-button"
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPage((current) => Math.min(pagination.totalPages, current + 1))
                }
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {riderInvites.length > 0 && (
        <section className="admin-orders-section" aria-labelledby="rider-invites-title">
          <div className="admin-orders-heading">
            <div>
              <h2 id="rider-invites-title">Invitations sent ({riderInvites.length})</h2>
              <p>Invitations sent during this session.</p>
            </div>
          </div>
          <div className="rider-invite-list">
            {riderInvites.map((invite) => (
              <div className="rider-invite-list-item" key={invite.email}>
                <span>{invite.email}</span>
                <span>{invite.message}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
