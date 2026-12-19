"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaSearch,
  FaTimes,
  FaUserPlus,
  FaUsers,
} from "react-icons/fa";

const ADMIN_ROLES = [
  { label: "Operations", value: "operations" },
  { label: "Customer Support", value: "customer_support" },
  { label: "Finance", value: "finance" },
  { label: "Super Admin", value: "super_admin" },
];

export default function AdminUsersPage() {
  const [staff, setStaff] = useState([]);
  const [invites, setInvites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [query, setQuery] = useState("");
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredStaff = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return staff;
    return staff.filter((member) =>
      [member.name, member.email, member.role, member.status]
        .some((value) => value?.toLowerCase().includes(search))
    );
  }, [staff, query]);

  const filteredInvites = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return invites;
    return invites.filter((invite) =>
      [invite.name, invite.email, invite.role]
        .some((value) => value?.toLowerCase().includes(search))
    );
  }, [invites, query]);

  const loadStaff = useCallback(async () => {
    setIsLoading(true);
    setLoadingError("");
    try {
      const response = await fetch("/api/admin/staff", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.message || "Could not load staff accounts.");
      }
      if (!Array.isArray(result.staff) || !Array.isArray(result.invites)) {
        throw new Error("The staff service returned an invalid response.");
      }
      setStaff(result.staff);
      setInvites(result.invites);
      return true;
    } catch (error) {
      setLoadingError(
        error instanceof Error ? error.message : "Could not load staff accounts."
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const addAdmin = async (event) => {
    event.preventDefault();
    setFormError("");
    setNotice("");

    const selectedRole = ADMIN_ROLES.find((adminRole) => adminRole.value === role);
    if (!name.trim() || !email.trim() || !selectedRole) {
      setFormError("Enter the admin's name, email address, and role.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (invites.some((invite) => invite.email === normalizedEmail)) {
      setFormError("An invitation for this email already exists.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/staff/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: normalizedEmail,
          role: selectedRole.value,
        }),
      });
      const responseText = await response.text();
      let result;

      if (responseText) {
        try {
          result = JSON.parse(responseText);
        } catch {
          if (!response.ok) {
            throw new Error("The invitation service returned an invalid response.");
          }
        }
      }

      if (!response.ok || result?.success === false) {
        throw new Error(
          typeof result?.message === "string"
            ? result.message
            : "Could not send the admin invitation."
        );
      }

      setName("");
      setEmail("");
      setRole("");
      setShowAdminForm(false);
      setNotice(
        typeof result?.message === "string"
          ? result.message
          : `Invitation sent to ${normalizedEmail}.`
      );
      await loadStaff();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Could not send the admin invitation."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-content">
      <header className="admin-topbar">
        <div className="admin-topbar-spacer" />
        <span className="admin-live-indicator">
          <span />
          Access management
        </span>
      </header>

      <section className="admin-page-heading admin-user-page-heading">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>User management</h1>
          <p className="admin-heading-description">
            Manage administrators and assign their access roles.
          </p>
        </div>
        <button
          className="admin-action-button"
          onClick={() => {
            setShowAdminForm((current) => !current);
            setFormError("");
            setNotice("");
          }}
          type="button"
        >
          <FaUserPlus aria-hidden="true" />
          Add an admin
        </button>
      </section>

      {loadingError && (
        <p className="admin-user-form-error" role="alert">{loadingError}</p>
      )}
      {notice && <p className="admin-user-notice" role="status">{notice}</p>}

      {showAdminForm && (
        <section className="admin-user-form-card" aria-labelledby="admin-form-title">
          <div className="admin-user-form-heading">
            <div>
              <p className="admin-eyebrow">NEW ADMIN</p>
              <h2 id="admin-form-title">Add an administrator</h2>
              <p>Enter the administrator’s details and choose a role.</p>
            </div>
            <button
              aria-label="Close admin form"
              className="admin-user-close"
              onClick={() => setShowAdminForm(false)}
              type="button"
            >
              <FaTimes aria-hidden="true" />
            </button>
          </div>
          <form className="admin-user-form" onSubmit={addAdmin}>
            <label>
              Full name
              <input
                autoComplete="name"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
            <label>
              Email address
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label>
              Role
              <select
                onChange={(event) => setRole(event.target.value)}
                required
                value={role}
              >
                <option value="">Select a role</option>
                {ADMIN_ROLES.map((adminRole) => (
                  <option key={adminRole.value} value={adminRole.value}>
                    {adminRole.label}
                  </option>
                ))}
              </select>
            </label>
            {formError && (
              <p className="admin-user-form-error" role="alert">{formError}</p>
            )}
            <div className="admin-user-form-actions">
              <button
                className="admin-user-cancel"
                onClick={() => setShowAdminForm(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="admin-action-button"
                disabled={isSubmitting}
                type="submit"
              >
                <FaUserPlus aria-hidden="true" />
                {isSubmitting ? "Sending…" : "Send invitation"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-user-section" aria-labelledby="staff-list-heading">
        <div className="admin-user-section-heading">
          <div>
            <p className="admin-eyebrow">ACCESS</p>
            <h2 id="staff-list-heading">Staff accounts ({staff.length})</h2>
          </div>
          <label className="admin-search">
            <FaSearch aria-hidden="true" />
            <input
              aria-label="Search staff and invitations"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, role, or status"
              type="search"
              value={query}
            />
          </label>
        </div>

        {isLoading ? (
          <p role="status">Loading staff accounts…</p>
        ) : filteredStaff.length ? (
          <div className="admin-user-table-wrap">
            <table className="admin-user-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email address</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map((member) => (
                  <tr key={member.id}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td><span className="admin-user-role">{member.role}</span></td>
                    <td>{member.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><FaUsers aria-hidden="true" /></span>
            <h3>{query ? "No staff accounts found" : "No staff accounts"}</h3>
            <p>
              {query
                ? "Try a different name, email, role, or status."
                : "Staff accounts will appear here when available."}
            </p>
          </div>
        )}
      </section>

      <section className="admin-user-section" aria-labelledby="invite-list-heading">
        <div className="admin-user-section-heading">
          <div>
            <p className="admin-eyebrow">PENDING ACCESS</p>
            <h2 id="invite-list-heading">Invitations ({invites.length})</h2>
          </div>
        </div>

        {isLoading ? (
          <p role="status">Loading invitations…</p>
        ) : filteredInvites.length ? (
          <div className="admin-user-table-wrap">
            <table className="admin-user-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email address</th>
                  <th scope="col">Role</th>
                  <th scope="col">Expires</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvites.map((invite) => (
                  <tr key={invite.id || invite.email}>
                    <td>{invite.name}</td>
                    <td>{invite.email}</td>
                    <td><span className="admin-user-role">{invite.role}</span></td>
                    <td>
                      {invite.expiresAt
                        ? new Date(invite.expiresAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><FaUsers aria-hidden="true" /></span>
            <h3>{query ? "No invitations found" : "No pending invitations"}</h3>
            <p>
              {query
                ? "Try a different name, email, or role."
                : "Invitations that are waiting to be accepted will appear here."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
