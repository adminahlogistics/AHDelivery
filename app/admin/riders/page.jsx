"use client";

import { useCallback, useEffect, useState } from "react";
import { FaUserPlus } from "react-icons/fa";
import RiderOnboardingWizard from "@/components/admin/RiderOnboardingWizard";

export default function AdminRidersPage() {
  const [riders, setRiders] = useState([]);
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

  const loadRiders = useCallback(async () => {
    setLoading(true);
    setLoadingError("");
    try {
      const response = await fetch("/api/delivery-bookings/riders", {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load rider accounts.");
      }
      setRiders(result.riders);
    } catch (error) {
      setLoadingError(
        error instanceof Error ? error.message : "Could not load rider accounts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRiders();
  }, [loadRiders]);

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

  const inviteRider = async (event) => {
    event.preventDefault();
    setInviteError("");
    setInviteNotice("");

    const normalizedEmail = inviteEmail.trim().toLowerCase();
    setIsInviting(true);
    try {
      const response = await fetch("/api/admin/riders/invite", {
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
          <button
            className="admin-action-button rider-onboard-trigger"
            onClick={() => {
              setWizardRiderId("");
              setWizardOpen(true);
            }}
            type="button"
          >
            <FaUserPlus aria-hidden="true" />
            Onboard a rider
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
                : `${riders.length} riders · ${riders.filter((rider) => rider.status === "active").length} active · ${riders.filter((rider) => rider.status === "inactive").length} inactive`}
            </p>
          </div>
        </div>
        {loadingError ? (
          <p className="admin-booking-error" role="alert">{loadingError}</p>
        ) : riders.length ? (
          <div className="rider-list">
            {riders.map((rider) => (
              <article className="rider-list-item" key={rider.id}>
                <span className="admin-customer-avatar" aria-hidden="true">
                  {(rider.name || "R").charAt(0).toUpperCase()}
                </span>
                <div className="rider-list-details">
                  <strong>{rider.name}</strong>
                  <span>{rider.email}</span>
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
                </span>
                <button
                  className="rider-list-action"
                  onClick={() => {
                    setWizardRiderId(rider.id);
                    setWizardOpen(true);
                  }}
                  type="button"
                >
                  {rider.onboardingProgress < 100 ? "Continue onboarding" : "Edit profile"}
                </button>
                <button
                  className="rider-list-action rider-list-status-action"
                  disabled={loading}
                  onClick={async () => {
                    setLoadingError("");
                    try {
                      const response = await fetch("/api/admin/riders", {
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
                      setRiders((current) =>
                        current.map((item) => item.id === rider.id ? result.rider : item)
                      );
                    } catch (error) {
                      setLoadingError(
                        error instanceof Error ? error.message : "Could not update rider status."
                      );
                    }
                  }}
                  type="button"
                >
                  {rider.status === "active" ? "Deactivate" : "Activate"}
                </button>
              </article>
            ))}
          </div>
        ) : (
          !loading && <p className="admin-booking-empty">No riders yet. Use “Onboard a rider” to add your first rider.</p>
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
