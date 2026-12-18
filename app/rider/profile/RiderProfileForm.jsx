"use client";

import Link from "next/link";
import { useState } from "react";

export default function RiderProfileForm({ user }) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notice, setNotice] = useState("");

  const previewChanges = (event) => {
    event.preventDefault();
    setNotice(
      "Preview updated. Changes are not saved to your account until profile editing is connected."
    );
  };

  return (
    <main className="rider-dashboard rider-profile-page">
      <header className="rider-header">
        <div>
          <p className="admin-eyebrow">AH DELIVERY · RIDER PORTAL</p>
          <h1>My profile</h1>
          <p>Review and update your rider contact details.</p>
        </div>
        <nav className="rider-profile-nav" aria-label="Rider navigation">
          <Link href="/rider">Rider workspace</Link>
          <Link href="/">Back to website</Link>
        </nav>
      </header>

      <section className="rider-profile-card" aria-labelledby="rider-profile-heading">
        <div className="rider-profile-card-heading">
          <span className="rider-profile-avatar" aria-hidden="true">
            {name.trim().charAt(0).toUpperCase() || "R"}
          </span>
          <div>
            <p className="admin-eyebrow">ACCOUNT DETAILS</p>
            <h2 id="rider-profile-heading">{name || "Rider"}</h2>
            <p>{user.email}</p>
          </div>
        </div>

        <p className="rider-profile-preview-note">
          Profile editing is a frontend preview for now. Updates will not be saved.
        </p>

        <form className="rider-profile-form" onSubmit={previewChanges}>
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
            <input autoComplete="email" readOnly type="email" value={user.email} />
          </label>
          <label>
            Phone number
            <input
              autoComplete="tel"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Add your phone number"
              type="tel"
              value={phone}
            />
          </label>
          <label className="rider-profile-address">
            Home address
            <textarea
              autoComplete="street-address"
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Add your home address"
              rows={3}
              value={address}
            />
          </label>

          {notice && (
            <p className="rider-profile-notice" role="status">{notice}</p>
          )}
          <div className="rider-profile-actions">
            <button className="rider-profile-save" type="submit">
              Preview changes
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
