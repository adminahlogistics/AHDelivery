"use client";

import { useEffect, useState } from "react";

const STEPS = [
  { title: "Contact details", description: "Basic rider information" },
  { title: "Address", description: "Home address and proof" },
  { title: "Identity", description: "BVN and NIN" },
  { title: "Review", description: "Confirm onboarding details" },
];

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  address: "",
  bvn: "",
  nin: "",
};

export default function RiderOnboardingWizard({ riderId, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(riderId ? 5 : 0);
  const [activeRiderId, setActiveRiderId] = useState(riderId || "");
  const [proofFile, setProofFile] = useState(null);
  const [ninSlipFile, setNinSlipFile] = useState(null);
  const [savedProof, setSavedProof] = useState(null);
  const [savedNinSlip, setSavedNinSlip] = useState(null);
  const [savedIdentity, setSavedIdentity] = useState({
    hasBvn: false,
    bvnLastFour: "",
    hasNin: false,
    ninLastFour: "",
  });
  const [loading, setLoading] = useState(Boolean(riderId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!riderId) return undefined;

    let active = true;
    const loadProfile = async () => {
      try {
        const response = await fetch(`/api/admin/riders/${riderId}`, {
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load rider details.");
        }
        if (!active) return;

        const profile = result.profile || result.rider || result.data;
        if (!profile || typeof profile !== "object") {
          throw new Error("The rider profile response was incomplete.");
        }
        setForm({
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          address: profile.address || "",
          bvn: "",
          nin: "",
        });
        setSavedProof(profile.proofOfAddress);
        setSavedNinSlip(profile.ninSlip);
        setProgress(profile.onboardingProgress || 0);
        setSavedIdentity({
          hasBvn: profile.hasBvn,
          bvnLastFour: profile.bvnLastFour,
          hasNin: profile.hasNin,
          ninLastFour: profile.ninLastFour,
        });
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load rider details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [riderId]);

  const saveStep = async (direction = 1) => {
    if (step === 3) {
      if (direction > 0) onClose();
      else setStep(2);
      return;
    }

    setError("");
    if (step === 2 && form.nin && form.nin.length !== 11) {
      setError("NIN must contain exactly 11 digits.");
      return;
    }
    if (
      !form.name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ||
      !form.phone.trim()
    ) {
      setError(
        "Enter a valid name, email address, and phone number in Contact details before saving."
      );
      return;
    }
    if (!activeRiderId) {
      setError(
        "A rider account cannot be created here because the backend has no POST /api/admin/riders endpoint. Invite the rider first."
      );
      return;
    }
    setSaving(true);
    try {
      const uploadDocument = async (riderId, documentType, file) => {
        const body = new FormData();
        body.append("file", file);
        const uploadResponse = await fetch(
          `/api/admin/riders/${riderId}/documents/${documentType}`,
          { method: "PUT", body }
        );
        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok || uploadResult?.success !== true) {
          throw new Error(
            uploadResult?.message || `Could not upload ${documentType}.`
          );
        }
      };

      if (step === 2 && form.nin && ninSlipFile) {
        await uploadDocument(activeRiderId, "nin-slip", ninSlipFile);
      }

      const stepData =
        step === 1
          ? { address: form.address }
          : step === 2
            ? { bvn: form.bvn, nin: form.nin }
            : {};
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        ...stepData,
      };
      const response = await fetch(`/api/admin/riders/${activeRiderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save rider details.");
      }

      const savedRider =
        result.rider || result.profile || result.data || { id: activeRiderId };
      const savedRiderId = savedRider.id || savedRider._id || activeRiderId;
      const normalizedSavedRider = { ...savedRider, id: savedRiderId };
      setActiveRiderId(savedRiderId);
      onSaved(normalizedSavedRider);
      setProgress(
        Number.isFinite(savedRider.onboardingProgress)
          ? savedRider.onboardingProgress
          : progress
      );

      if (step === 1 && proofFile) {
        await uploadDocument(savedRiderId, "proof-of-address", proofFile);
      }

      if (step === 1) setProofFile(null);
      if (step === 2 && form.nin && ninSlipFile) setNinSlipFile(null);
      if (step === 2) {
        setForm((current) => ({ ...current, bvn: "", nin: "" }));
      }
      if (step === 1 || step === 2) {
        const profileResponse = await fetch(
          `/api/admin/riders/${savedRiderId}`,
          { cache: "no-store" }
        );
        const profileResult = await profileResponse.json();
        if (!profileResponse.ok || !profileResult.success) {
          throw new Error(profileResult.message || "Could not reload rider details.");
        }
        const savedProfile =
          profileResult.profile || profileResult.rider || profileResult.data;
        if (!savedProfile || typeof savedProfile !== "object") {
          throw new Error("The rider profile response was incomplete.");
        }
        if (Number.isFinite(savedProfile.onboardingProgress)) {
          setProgress(savedProfile.onboardingProgress);
        }
        setSavedProof(savedProfile.proofOfAddress);
        setSavedNinSlip(savedProfile.ninSlip);
        setSavedIdentity({
          hasBvn: savedProfile.hasBvn,
          bvnLastFour: savedProfile.bvnLastFour,
          hasNin: savedProfile.hasNin,
          ninLastFour: savedProfile.ninLastFour,
        });
      }
      setStep((current) => current + direction);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save rider details."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rider-onboard-card rider-wizard" aria-labelledby="rider-wizard-title">
      <header className="rider-wizard-header">
        <div>
          <p className="admin-eyebrow">RIDER ONBOARDING</p>
          <h2 id="rider-wizard-title">
            {riderId ? `Complete ${form.name || "rider"}’s profile` : "Onboard a rider"}
          </h2>
          <p>Choose any step to edit it. Save each step to keep your changes.</p>
        </div>
        <button className="rider-wizard-close" onClick={onClose} type="button">
          Close
        </button>
      </header>

      <nav className="rider-wizard-steps" aria-label="Onboarding steps">
        {STEPS.map((item, index) => (
          <button
            aria-current={index === step ? "step" : undefined}
            className={`rider-wizard-step${index === step ? " rider-wizard-step-current" : ""}${index < step ? " rider-wizard-step-done" : ""}`}
            disabled={saving}
            key={item.title}
            onClick={() => setStep(index)}
            type="button"
          >
            <span className="rider-wizard-step-number">
              {index < step ? "✓" : index + 1}
            </span>
            <span className="rider-wizard-step-copy">
              <strong>{item.title}</strong>
              <small>{item.description}</small>
            </span>
          </button>
        ))}
      </nav>

      {loading ? (
        <p className="admin-booking-empty">Loading rider details…</p>
      ) : (
        <form
          className="rider-wizard-form"
          onSubmit={(event) => {
            event.preventDefault();
            saveStep();
          }}
        >
          <div className="rider-wizard-stage">
            {step === 0 && (
              <>
                <div className="rider-wizard-stage-heading">
                  <h3>Contact details</h3>
                  <p>A rider is added to your list as soon as these details are saved.</p>
                </div>
                <div className="rider-details-grid">
                  <label>
                    Full name
                    <input
                      autoComplete="name"
                      maxLength={100}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, name: event.target.value }))
                      }
                      required
                      value={form.name}
                    />
                  </label>
                  <label>
                    Email address
                    <input
                      autoComplete="email"
                      maxLength={254}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, email: event.target.value }))
                      }
                      required
                      type="email"
                      value={form.email}
                    />
                  </label>
                  <label>
                    Phone number
                    <input
                      autoComplete="tel"
                      maxLength={30}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, phone: event.target.value }))
                      }
                      required
                      type="tel"
                      value={form.phone}
                    />
                  </label>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="rider-wizard-stage-heading">
                  <h3>Address and proof of address</h3>
                  <p>You can save what you have now and come back to missing items later.</p>
                </div>
                <div className="rider-details-grid">
                  <label className="rider-details-wide">
                    Home address
                    <textarea
                      autoComplete="street-address"
                      maxLength={500}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, address: event.target.value }))
                      }
                      rows={3}
                      value={form.address}
                    />
                  </label>
                  <label className="rider-details-wide">
                    Proof of address (PDF, JPG or PNG; max 5 MB)
                    <input
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      onChange={(event) => setProofFile(event.target.files?.[0] || null)}
                      type="file"
                    />
                    {savedProof && (
                      <>
                        <a
                          className="rider-document-link"
                          href={`/api/admin/riders/${activeRiderId}/documents/proof-of-address`}
                        >
                          Download saved document: {savedProof.fileName}
                        </a>
                        <span className={`rider-document-status rider-document-status-${savedProof.approvalStatus}`}>
                          {savedProof.approvalStatus === "approved"
                            ? "Approved"
                            : savedProof.approvalStatus === "declined"
                              ? "Declined — upload a replacement if needed"
                              : "Awaiting approval"}
                        </span>
                        {savedProof.reviewNote && (
                          <small className="rider-document-review-note">
                            Review note: {savedProof.reviewNote}
                          </small>
                        )}
                      </>
                    )}
                  </label>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="rider-wizard-stage-heading">
                  <h3>Identity details</h3>
                  <p>BVN is optional. Include the NIN slip whenever you submit an NIN.</p>
                </div>
                <div className="rider-details-grid">
                  <label>
                    BVN
                    <input
                      autoComplete="off"
                      inputMode="numeric"
                      maxLength={11}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          bvn: event.target.value.replace(/\D/g, "").slice(0, 11),
                        }))
                      }
                      placeholder={
                        savedIdentity.hasBvn
                          ? `Saved ending ${savedIdentity.bvnLastFour}; blank keeps it`
                          : "11 digits"
                      }
                      type="password"
                      value={form.bvn}
                    />
                  </label>
                  <label>
                    NIN
                    <input
                      autoComplete="off"
                      inputMode="numeric"
                      maxLength={11}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          nin: event.target.value.replace(/\D/g, "").slice(0, 11),
                        }))
                      }
                      minLength={11}
                      placeholder={
                        savedIdentity.hasNin
                          ? `Saved ending ${savedIdentity.ninLastFour}; blank keeps it`
                          : "11 digits"
                      }
                      pattern="[0-9]{11}"
                      type="password"
                      value={form.nin}
                    />
                    <span className="rider-form-hint">
                      Upload the NIN slip whenever you submit an NIN number.
                    </span>
                  </label>
                  <label className="rider-details-wide">
                    NIN slip (PDF, JPG or PNG; max 5 MB)
                    <input
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      onChange={(event) =>
                        setNinSlipFile(event.target.files?.[0] || null)
                      }
                      required={Boolean(form.nin)}
                      type="file"
                    />
                    {savedNinSlip && (
                      <>
                        <a
                          className="rider-document-link"
                          href={`/api/admin/riders/${activeRiderId}/documents/nin-slip`}
                        >
                          Download saved NIN slip: {savedNinSlip.fileName}
                        </a>
                        <span className={`rider-document-status rider-document-status-${savedNinSlip.approvalStatus}`}>
                          {savedNinSlip.approvalStatus === "approved"
                            ? "Approved"
                            : savedNinSlip.approvalStatus === "declined"
                              ? "Declined — upload a replacement if needed"
                              : "Awaiting approval"}
                        </span>
                        {savedNinSlip.reviewNote && (
                          <small className="rider-document-review-note">
                            Review note: {savedNinSlip.reviewNote}
                          </small>
                        )}
                      </>
                    )}
                  </label>
                </div>
                <p className="rider-privacy-note">
                  Saved BVN and NIN values are masked. Leave a field blank to keep an existing number unchanged.
                </p>
              </>
            )}

            {step === 3 && (
              <>
                <div className="rider-wizard-stage-heading">
                  <h3>Onboarding saved</h3>
                  <p>
                    This rider will remain in the rider list at {progress}% complete. You can continue onboarding later.
                  </p>
                </div>
                <div className="rider-wizard-summary">
                  <strong>{form.name}</strong>
                  <span>{form.email}</span>
                  <span>{form.phone}</span>
                  <div className="rider-progress">
                    <div className="rider-progress-label">
                      <span>Profile completion</span>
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
                </div>
              </>
            )}
          </div>

          {error && <p className="rider-form-message rider-form-error" role="alert">{error}</p>}

          <footer className="rider-wizard-actions">
            {step > 0 ? (
              <button
                className="rider-wizard-secondary"
                disabled={saving}
                onClick={() => saveStep(-1)}
                type="button"
              >
                Back
              </button>
            ) : <span />}
            <button className="admin-action-button" disabled={saving} type="submit">
              {saving
                ? "Saving…"
                : step === 3
                  ? "Finish"
                  : "Save and continue"}
            </button>
          </footer>
        </form>
      )}
    </section>
  );
}
