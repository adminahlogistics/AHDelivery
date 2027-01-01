"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { sessionFetch } from "@/lib/session";

const DOCUMENT_TYPES = [
  ["governmentId", "Government-issued ID"],
  ["driversLicence", "Driver’s licence"],
  ["vehicleRegistration", "Vehicle registration"],
  ["insurance", "Insurance document"],
];

async function readResponse(response, fallback) {
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || fallback);
  }
  return result;
}

export default function RiderProfileForm({ user }) {
  const [profile, setProfile] = useState({
    name: typeof user.name === "string" ? user.name : "",
    email: typeof user.email === "string" ? user.email : "",
    phone: "",
    address: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    documents: {},
  });
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    sessionFetch("/api/rider/profile", { cache: "no-store" })
      .then((response) =>
        readResponse(response, "Could not load your rider profile.")
      )
      .then((result) => {
        const data = result.profile || result.user || result.rider || result.data;
        if (!data || typeof data !== "object") {
          throw new Error("The rider profile response was incomplete.");
        }
        if (active) {
          setProfile((current) => ({
            ...current,
            ...data,
            name: typeof data.name === "string" ? data.name : current.name,
            email: typeof data.email === "string" ? data.email : current.email,
            phone: typeof data.phone === "string" ? data.phone : current.phone,
            address: typeof data.address === "string" ? data.address : current.address,
            emergencyContactName:
              typeof data.emergencyContactName === "string"
                ? data.emergencyContactName
                : current.emergencyContactName,
            emergencyContactPhone:
              typeof data.emergencyContactPhone === "string"
                ? data.emergencyContactPhone
                : current.emergencyContactPhone,
            documents: data.documents || current.documents,
          }));
          setError("");
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load your rider profile."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await sessionFetch("/api/rider/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          address: profile.address,
          emergencyContactName: profile.emergencyContactName,
          emergencyContactPhone: profile.emergencyContactPhone,
        }),
      });
      const result = await readResponse(response, "Could not save your profile.");
      const updated = result.profile || result.user || result.rider;
      if (updated && typeof updated === "object") {
        setProfile((current) => ({ ...current, ...updated }));
      }
      setNotice("Your profile has been updated.");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const uploadDocument = async (documentType) => {
    const file = files[documentType];
    if (!file) return;
    setUploading(documentType);
    setError("");
    setNotice("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await sessionFetch(
        `/api/rider/profile/documents/${encodeURIComponent(documentType)}`,
        { method: "PUT", body }
      );
      const result = await readResponse(response, "Could not upload this document.");
      setProfile((current) => ({
        ...current,
        documents: {
          ...current.documents,
          [documentType]: result.document || {
            fileName: file.name,
            status: "uploaded",
          },
        },
      }));
      setFiles((current) => ({ ...current, [documentType]: null }));
      setNotice(`${file.name} was uploaded.`);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Could not upload this document."
      );
    } finally {
      setUploading("");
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
            {(typeof profile.name === "string" ? profile.name : "").trim().charAt(0).toUpperCase() || "R"}
          </span>
          <div>
            <p className="admin-eyebrow">ACCOUNT DETAILS</p>
            <h2 id="rider-profile-heading">{profile.name || "Rider"}</h2>
            <p>{profile.email || user.email}</p>
          </div>
        </div>

        {loading && <p className="rider-profile-preview-note">Loading profile…</p>}
        {error && <p className="register-message register-error" role="alert">{error}</p>}
        {notice && <p className="rider-profile-notice" role="status">{notice}</p>}

        <section className="rider-profile-operations" aria-labelledby="rider-operations-heading">
          <div className="rider-profile-subheading">
            <h3 id="rider-operations-heading">Operational information</h3>
            <span>Provided by rider account services</span>
          </div>
          <dl>
            <div><dt>Rider ID</dt><dd>{profile.id || profile._id || "Not recorded"}</dd></div>
            <div><dt>Account status</dt><dd>{profile.status || "Not recorded"}</dd></div>
            <div><dt>Onboarding date</dt><dd>{profile.onboardingDate || "Not recorded"}</dd></div>
            <div><dt>Assigned branch</dt><dd>{profile.branch?.name || profile.branch || "Not assigned"}</dd></div>
            <div><dt>Assigned zone</dt><dd>{profile.zone?.name || profile.zone || "Not assigned"}</dd></div>
            <div><dt>Assigned vehicle</dt><dd>{profile.vehicle?.type || "Not assigned"}</dd></div>
            <div><dt>Vehicle registration</dt><dd>{profile.vehicle?.registration || "Not recorded"}</dd></div>
          </dl>
        </section>

        <form className="rider-profile-form" onSubmit={saveProfile}>
          <label>
            Full name
            <input
              autoComplete="name"
              name="name"
              onChange={updateField}
              required
              value={profile.name}
            />
          </label>
          <label>
            Email address
            <input autoComplete="email" readOnly type="email" value={profile.email || user.email} />
          </label>
          <label>
            Phone number
            <input
              autoComplete="tel"
              name="phone"
              onChange={updateField}
              type="tel"
              value={profile.phone}
            />
          </label>
          <label className="rider-profile-address">
            Home address
            <textarea
              autoComplete="street-address"
              name="address"
              onChange={updateField}
              rows={3}
              value={profile.address}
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
              name="emergencyContactName"
              onChange={updateField}
              value={profile.emergencyContactName}
            />
          </label>
          <label>
            Contact phone
            <input
              autoComplete="tel"
              name="emergencyContactPhone"
              onChange={updateField}
              type="tel"
              value={profile.emergencyContactPhone}
            />
          </label>
          <div className="rider-profile-subheading rider-profile-address">
            <h3>Documents</h3>
            <span>Upload your current supporting documents</span>
          </div>
          {DOCUMENT_TYPES.map(([documentType, label]) => (
            <div className="rider-profile-document" key={documentType}>
              <label htmlFor={`rider-document-${documentType}`}>{label}</label>
              <input
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                id={`rider-document-${documentType}`}
                onChange={(event) =>
                  setFiles((current) => ({
                    ...current,
                    [documentType]: event.target.files?.[0] || null,
                  }))
                }
                type="file"
              />
              <small>
                {files[documentType]?.name ||
                  profile.documents?.[documentType]?.fileName ||
                  profile.documents?.[documentType]?.status ||
                  "No document uploaded"}
              </small>
              <button
                className="rider-profile-save"
                disabled={!files[documentType] || uploading === documentType || loading}
                onClick={() => uploadDocument(documentType)}
                type="button"
              >
                {uploading === documentType ? "Uploading…" : "Upload document"}
              </button>
            </div>
          ))}

          <div className="rider-profile-actions">
            <button className="rider-profile-save" disabled={saving || loading} type="submit">
              {saving ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
