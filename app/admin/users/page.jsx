"use client";

import { useMemo, useState } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaSearch,
  FaTimes,
  FaUserPlus,
  FaUsers,
} from "react-icons/fa";

export default function AdminUsersPage() {
  const [invitations, setInvitations] = useState([]);
  const [query, setQuery] = useState("");
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const filteredInvitations = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return invitations;
    return invitations.filter((invitation) =>
      [invitation.name, invitation.email]
        .some((value) => value.toLowerCase().includes(search))
    );
  }, [invitations, query]);

  const createInvitation = (event) => {
    event.preventDefault();
    setFormError("");
    setNotice("");

    if (!name.trim() || !email.trim()) {
      setFormError("Enter a name and email address.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (invitations.some((invitation) => invitation.email === normalizedEmail)) {
      setFormError("An invitation for this email already exists in this session.");
      return;
    }

    setInvitations((current) => [
      {
        name: name.trim(),
        email: normalizedEmail,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);
    setName("");
    setEmail("");
    setShowInviteForm(false);
    setNotice("Invitation added to this session preview. It was not sent.");
  };

  const cancelInvitation = (invitationEmail) => {
    setInvitations((current) =>
      current.filter((invitation) => invitation.email !== invitationEmail)
    );
    setNotice("Invitation removed from this session preview.");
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
            Manage administrator access and invitations.
          </p>
        </div>
        <button
          className="admin-action-button"
          onClick={() => {
            setShowInviteForm((current) => !current);
            setFormError("");
            setNotice("");
          }}
          type="button"
        >
          <FaUserPlus aria-hidden="true" />
          Add an admin
        </button>
      </section>

      <div className="admin-user-preview" role="status">
        <FaEnvelope aria-hidden="true" />
        <p>
          Frontend preview: invitations are not sent or saved permanently until
          the admin management service is connected.
        </p>
      </div>

      {notice && <p className="admin-user-notice" role="status">{notice}</p>}

      {showInviteForm && (
        <section className="admin-user-invite-card" aria-labelledby="admin-invite-title">
          <div className="admin-user-card-heading">
            <div>
              <p className="admin-eyebrow">NEW INVITATION</p>
              <h2 id="admin-invite-title">Add an administrator</h2>
              <p>Enter the person’s details to preview an admin invitation.</p>
            </div>
            <button
              aria-label="Close invitation form"
              className="admin-user-close"
              onClick={() => setShowInviteForm(false)}
              type="button"
            >
              <FaTimes aria-hidden="true" />
            </button>
          </div>
          <form className="admin-user-invite-form" onSubmit={createInvitation}>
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
            {formError && (
              <p className="admin-user-form-error" role="alert">{formError}</p>
            )}
            <div className="admin-user-form-actions">
              <button
                className="admin-user-cancel"
                onClick={() => setShowInviteForm(false)}
                type="button"
              >
                Cancel
              </button>
              <button className="admin-action-button" type="submit">
                <FaUserPlus aria-hidden="true" />
                Create preview invite
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-user-stats" aria-label="User management summary">
        <article className="admin-user-stat-card">
          <span className="admin-user-stat-icon"><FaUsers aria-hidden="true" /></span>
          <div>
            <span>Admin accounts</span>
            <strong>Not connected</strong>
          </div>
        </article>
        <article className="admin-user-stat-card">
          <span className="admin-user-stat-icon"><FaClock aria-hidden="true" /></span>
          <div>
            <span>Preview invitations</span>
            <strong>{invitations.length}</strong>
          </div>
        </article>
        <article className="admin-user-stat-card">
          <span className="admin-user-stat-icon"><FaCheckCircle aria-hidden="true" /></span>
          <div>
            <span>Roles &amp; permissions</span>
            <strong>Coming soon</strong>
          </div>
        </article>
      </section>

      <section className="admin-user-section" aria-labelledby="admin-invitations-heading">
        <div className="admin-user-section-heading">
          <div>
            <p className="admin-eyebrow">ACCESS</p>
            <h2 id="admin-invitations-heading">Admin invitations</h2>
          </div>
          <label className="admin-search">
            <FaSearch aria-hidden="true" />
            <input
              aria-label="Search invitations"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or email"
              type="search"
              value={query}
            />
          </label>
        </div>

        {filteredInvitations.length ? (
          <div className="admin-user-table-wrap">
            <table className="admin-user-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email address</th>
                  <th scope="col">Access</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredInvitations.map((invitation) => (
                  <tr key={invitation.email}>
                    <td>{invitation.name}</td>
                    <td>{invitation.email}</td>
                    <td>Administrator</td>
                    <td><span className="admin-user-pending">Preview only</span></td>
                    <td>
                      <button
                        className="admin-user-remove"
                        onClick={() => cancelInvitation(invitation.email)}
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
            <h3>{query ? "No invitations found" : "No invitations yet"}</h3>
            <p>
              {query
                ? "Try a different name or email."
                : "Create a preview invitation to see how admin onboarding will look."}
            </p>
          </div>
        )}
      </section>

      <section className="admin-user-future" aria-label="More user management tools">
        <article>
          <p className="admin-eyebrow">COMING SOON</p>
          <h2>Roles &amp; permissions</h2>
          <p>Set access levels for finance, operations, customer support, and other teams.</p>
        </article>
        <article>
          <p className="admin-eyebrow">COMING SOON</p>
          <h2>Admin activity</h2>
          <p>Review account changes and important actions taken by administrators.</p>
        </article>
      </section>
    </main>
  );
}
