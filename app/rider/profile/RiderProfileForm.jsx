"use client";

import Link from "next/link";
import { useState } from "react";

export default function RiderProfileForm({ user }) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notice, setNotice] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [documents, setDocuments] = useState({});

  const previewChanges = (event) => {
    event.preventDefault();
    setNotice(
      "Preview updated. Changes are not saved to your account until profile editing is connected."
    );
  };

  const selectDocument = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setDocuments((current) => ({ ...current, [event.target.name]: file.name }));
    }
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
          Frontend preview only. Profile edits and selected files stay in this
          page and are not uploaded or saved.
        </p>

        <section className="rider-profile-operations" aria-labelledby="rider-operations-heading">
          <div className="rider-profile-subheading">
            <h3 id="rider-operations-heading">Operational information</h3>
            <span>Provided by rider account services</span>
          </div>
          <dl>
            <div><dt>Rider ID</dt><dd>Not connected</dd></div>
            <div><dt>Account status</dt><dd>Not connected</dd></div>
            <div><dt>Onboarding date</dt><dd>Not connected</dd></div>
            <div><dt>Assigned branch</dt><dd>Not connected</dd></div>
            <div><dt>Assigned zone</dt><dd>Not connected</dd></div>
            <div><dt>Assigned vehicle</dt><dd>Not connected</dd></div>
            <div><dt>Vehicle registration</dt><dd>Not connected</dd></div>
          </dl>
        </section>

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
          <div className="rider-profile-subheading rider-profile-address">
            <h3>Emergency contact</h3>
            <span>Contact information for urgent situations</span>
          </div>
          <label>
            Contact name
            <input
              autoComplete="name"
              onChange={(event) => setEmergencyName(event.target.value)}
              placeholder="Emergency contact name"
              value={emergencyName}
            />
          </label>
          <label>
            Contact phone
            <input
              autoComplete="tel"
              onChange={(event) => setEmergencyPhone(event.target.value)}
              placeholder="Emergency contact phone"
              type="tel"
              value={emergencyPhone}
            />
          </label>
          <div className="rider-profile-subheading rider-profile-address">
            <h3>Documents</h3>
            <span>Replacement uploads are not sent to the server in this preview</span>
          </div>
          {[
            ["governmentId", "Government-issued ID"],
            ["driversLicence", "Driver’s licence"],
            ["vehicleRegistration", "Vehicle registration"],
            ["insurance", "Insurance document"],
          ].map(([field, label]) => (
            <label className="rider-profile-document" key={field}>
              {label}
              <input
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                name={field}
                onChange={selectDocument}
                type="file"
              />
              <small>{documents[field] || "No file selected · status unavailable"}</small>
            </label>
          ))}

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
