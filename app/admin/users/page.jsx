"use client";

import { useMemo, useState } from "react";
import {
  FaSearch,
  FaTimes,
  FaUserPlus,
  FaUsers,
} from "react-icons/fa";

const ADMIN_ROLES = [
  "Operations",
  "Customer Support",
  "Finance",
  "Super Admin",
];

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState([]);
  const [query, setQuery] = useState("");
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const filteredAdmins = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return admins;
    return admins.filter((admin) =>
      [admin.name, admin.email, admin.role]
        .some((value) => value.toLowerCase().includes(search))
    );
  }, [admins, query]);

  const addAdmin = (event) => {
    event.preventDefault();
    setFormError("");
    setNotice("");

    if (!name.trim() || !email.trim() || !role) {
      setFormError("Enter the admin's name, email address, and role.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (admins.some((admin) => admin.email === normalizedEmail)) {
      setFormError("An admin with this email address already exists.");
      return;
    }

    setAdmins((current) => [
      { name: name.trim(), email: normalizedEmail, role },
      ...current,
    ]);
    setName("");
    setEmail("");
    setRole("");
    setShowAdminForm(false);
    setNotice("Admin added.");
  };

  const removeAdmin = (adminEmail) => {
    setAdmins((current) =>
      current.filter((admin) => admin.email !== adminEmail)
    );
    setNotice("Admin removed.");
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
                  <option key={adminRole} value={adminRole}>
                    {adminRole}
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
              <button className="admin-action-button" type="submit">
                <FaUserPlus aria-hidden="true" />
                Add admin
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-user-section" aria-labelledby="admin-list-heading">
        <div className="admin-user-section-heading">
          <div>
            <p className="admin-eyebrow">ACCESS</p>
            <h2 id="admin-list-heading">Admins ({admins.length})</h2>
          </div>
          <label className="admin-search">
            <FaSearch aria-hidden="true" />
            <input
              aria-label="Search admins"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, or role"
              type="search"
              value={query}
            />
          </label>
        </div>

        {filteredAdmins.length ? (
          <div className="admin-user-table-wrap">
            <table className="admin-user-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email address</th>
                  <th scope="col">Role</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.map((admin) => (
                  <tr key={admin.email}>
                    <td>{admin.name}</td>
                    <td>{admin.email}</td>
                    <td><span className="admin-user-role">{admin.role}</span></td>
                    <td>
                      <button
                        className="admin-user-remove"
                        onClick={() => removeAdmin(admin.email)}
                        type="button"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><FaUsers aria-hidden="true" /></span>
            <h3>{query ? "No admins found" : "No admins added"}</h3>
            <p>
              {query
                ? "Try a different name, email, or role."
                : "Add an admin and assign their role to manage access."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
