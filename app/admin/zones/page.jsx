"use client";

import { useMemo, useState } from "react";
import {
  FaEdit,
  FaMapMarkerAlt,
  FaPlus,
  FaSearch,
  FaShippingFast,
  FaUsers,
} from "react-icons/fa";

const EMPTY_ZONE = {
  name: "",
  code: "",
  description: "",
  state: "",
  city: "",
  coveredAreas: "",
};

export default function DeliveryZonesPage() {
  const [zones, setZones] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [zoneForm, setZoneForm] = useState(EMPTY_ZONE);
  const [riderEmail, setRiderEmail] = useState("");
  const [assignmentZone, setAssignmentZone] = useState("");
  const [editingId, setEditingId] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const visibleZones = useMemo(() => {
    const search = query.trim().toLowerCase();
    return zones.filter((zone) => {
      const matchesStatus = filter === "all" || zone.status === filter;
      const matchesSearch =
        !search ||
        [zone.name, zone.code, zone.state, zone.city, ...zone.coveredAreas]
          .some((value) => value.toLowerCase().includes(search));
      return matchesStatus && matchesSearch;
    });
  }, [filter, query, zones]);

  const updateZoneForm = (event) => {
    const { name, value } = event.target;
    setZoneForm((current) => ({ ...current, [name]: value }));
  };

  const saveZone = (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const code = zoneForm.code.trim().toUpperCase();
    const duplicateCode = zones.some(
      (zone) => zone.code === code && zone.id !== editingId
    );
    if (duplicateCode) {
      setError("Each zone must have a unique code.");
      return;
    }

    const savedZone = {
      ...zoneForm,
      id: editingId || String(Date.now()),
      code,
      name: zoneForm.name.trim(),
      description: zoneForm.description.trim(),
      state: zoneForm.state.trim(),
      city: zoneForm.city.trim(),
      coveredAreas: zoneForm.coveredAreas
        .split(",")
        .map((area) => area.trim())
        .filter(Boolean),
      status: editingId
        ? zones.find((zone) => zone.id === editingId)?.status || "active"
        : "active",
      updatedAt: new Date().toISOString(),
    };

    setZones((current) =>
      editingId
        ? current.map((zone) => zone.id === editingId ? savedZone : zone)
        : [savedZone, ...current]
    );
    setZoneForm(EMPTY_ZONE);
    setEditingId("");
    setNotice("Preview only: zone details are not saved to the server.");
  };

  const editZone = (zone) => {
    setEditingId(zone.id);
    setZoneForm({
      name: zone.name,
      code: zone.code,
      description: zone.description,
      state: zone.state,
      city: zone.city,
      coveredAreas: zone.coveredAreas.join(", "),
    });
    setError("");
    setNotice("");
  };

  const toggleZoneStatus = (zoneId) => {
    setZones((current) =>
      current.map((zone) =>
        zone.id === zoneId
          ? { ...zone, status: zone.status === "active" ? "inactive" : "active" }
          : zone
      )
    );
  };

  const previewAssignment = (event) => {
    event.preventDefault();
    if (!assignmentZone || !riderEmail.trim()) return;

    const zone = zones.find((item) => item.id === assignmentZone);
    setAssignments((current) => [
      {
        id: String(Date.now()),
        riderEmail: riderEmail.trim().toLowerCase(),
        zoneName: zone?.name || "Selected zone",
        assignedAt: new Date().toLocaleString(),
      },
      ...current,
    ]);
    setRiderEmail("");
    setAssignmentZone("");
    setNotice("Preview only: the zone assignment was not saved to the server.");
  };

  const removePreviewAssignment = (assignmentId) => {
    setAssignments((current) =>
      current.filter((assignment) => assignment.id !== assignmentId)
    );
  };

  const activeCount = zones.filter((zone) => zone.status === "active").length;

  return (
    <main className="admin-content">
      <header className="admin-topbar">
        <div className="admin-topbar-spacer" />
        <span className="admin-live-indicator">
          <span />
          Delivery operations
        </span>
      </header>

      <section className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">OPERATIONS</p>
          <h1>Delivery zones</h1>
          <p className="admin-heading-description">
            Define service areas and preview rider assignments.
          </p>
        </div>
      </section>

      <p className="zones-preview-notice" role="note">
        Frontend preview only. Zones, assignments, and status changes remain in
        this page’s memory and are lost on refresh; no API or database is
        connected.
      </p>

      {notice && <p className="admin-user-notice" role="status">{notice}</p>}
      {error && <p className="admin-booking-error" role="alert">{error}</p>}

      <section className="zones-overview" aria-label="Zone overview">
        <article>
          <FaMapMarkerAlt aria-hidden="true" />
          <span>Total zones</span>
          <strong>{zones.length}</strong>
        </article>
        <article>
          <FaMapMarkerAlt aria-hidden="true" />
          <span>Active zones</span>
          <strong>{activeCount}</strong>
        </article>
        <article>
          <FaUsers aria-hidden="true" />
          <span>Rider assignments</span>
          <strong>{assignments.length}</strong>
        </article>
        <article>
          <FaShippingFast aria-hidden="true" />
          <span>Associated deliveries</span>
          <strong>—</strong>
        </article>
      </section>

      <section className="zones-management-grid">
        <section className="zones-panel" aria-labelledby="zone-form-title">
          <div className="zones-panel-heading">
            <div>
              <p className="admin-eyebrow">{editingId ? "EDIT ZONE" : "ZONE SETUP"}</p>
              <h2 id="zone-form-title">{editingId ? "Update zone" : "Create a zone"}</h2>
            </div>
            <FaMapMarkerAlt aria-hidden="true" />
          </div>
          <form className="zones-form" onSubmit={saveZone}>
            <label>
              Zone name
              <input
                maxLength={100}
                name="name"
                onChange={updateZoneForm}
                required
                value={zoneForm.name}
              />
            </label>
            <label>
              Zone code
              <input
                maxLength={24}
                name="code"
                onChange={updateZoneForm}
                required
                value={zoneForm.code}
              />
            </label>
            <label>
              State
              <input
                maxLength={80}
                name="state"
                onChange={updateZoneForm}
                required
                value={zoneForm.state}
              />
            </label>
            <label>
              City
              <input
                maxLength={80}
                name="city"
                onChange={updateZoneForm}
                required
                value={zoneForm.city}
              />
            </label>
            <label className="zones-field-wide">
              Covered areas
              <input
                maxLength={500}
                name="coveredAreas"
                onChange={updateZoneForm}
                placeholder="Comma-separated city areas or districts"
                required
                value={zoneForm.coveredAreas}
              />
              <small>Delivery matching will use admin-managed area tags.</small>
            </label>
            <label className="zones-field-wide">
              Description
              <textarea
                maxLength={500}
                name="description"
                onChange={updateZoneForm}
                rows={3}
                value={zoneForm.description}
              />
            </label>
            <div className="zones-form-actions zones-field-wide">
              {editingId && (
                <button
                  className="zones-secondary-button"
                  onClick={() => {
                    setEditingId("");
                    setZoneForm(EMPTY_ZONE);
                  }}
                  type="button"
                >
                  Cancel edit
                </button>
              )}
              <button className="admin-action-button" type="submit">
                <FaPlus aria-hidden="true" />
                {editingId ? "Preview update" : "Preview zone"}
              </button>
            </div>
          </form>
        </section>

        <section className="zones-panel" aria-labelledby="zone-assignment-title">
          <div className="zones-panel-heading">
            <div>
              <p className="admin-eyebrow">RIDER MANAGEMENT</p>
              <h2 id="zone-assignment-title">Rider zone assignments</h2>
            </div>
            <FaUsers aria-hidden="true" />
          </div>
          <form className="zones-form zones-assignment-form" onSubmit={previewAssignment}>
            <label>
              Rider email
              <input
                autoComplete="email"
                onChange={(event) => setRiderEmail(event.target.value)}
                placeholder="rider@example.com"
                required
                type="email"
                value={riderEmail}
              />
            </label>
            <label>
              Delivery zone
              <select
                onChange={(event) => setAssignmentZone(event.target.value)}
                required
                value={assignmentZone}
              >
                <option value="">Select a zone</option>
                {zones
                  .filter((zone) => zone.status === "active")
                  .map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} · {zone.code}
                    </option>
                  ))}
              </select>
            </label>
            <button
              className="admin-action-button zones-field-wide"
              disabled={!zones.some((zone) => zone.status === "active")}
              type="submit"
            >
              Preview assignment
            </button>
          </form>
          <p className="zones-help-text">
            Only active zones can be selected. Rider identity, eligibility,
            history, and admin audit data will come from the API.
          </p>
          {assignments.length > 0 ? (
            <div className="zones-preview-assignments">
              {assignments.map((assignment) => (
                <article key={assignment.id}>
                  <div>
                    <strong>{assignment.riderEmail}</strong>
                    <span>{assignment.zoneName} · {assignment.assignedAt}</span>
                  </div>
                  <button
                    aria-label={`Remove preview assignment for ${assignment.riderEmail}`}
                    onClick={() => removePreviewAssignment(assignment.id)}
                    type="button"
                  >
                    Remove
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <p className="zones-empty-small">
              No rider assignments are loaded. Preview entries are not persisted.
            </p>
          )}
        </section>
      </section>

      <section className="zones-panel zones-list-panel" aria-labelledby="zones-list-title">
        <div className="zones-panel-heading zones-list-heading">
          <div>
            <p className="admin-eyebrow">ZONE DIRECTORY</p>
            <h2 id="zones-list-title">All delivery zones</h2>
          </div>
          <div className="zones-list-controls">
            <label className="zones-search">
              <FaSearch aria-hidden="true" />
              <span className="rider-portal-sr-only">Search zones</span>
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search zones"
                value={query}
              />
            </label>
            <select
              aria-label="Filter zones by status"
              onChange={(event) => setFilter(event.target.value)}
              value={filter}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
        {visibleZones.length ? (
          <div className="zones-list">
            {visibleZones.map((zone) => (
              <article className="zones-list-item" key={zone.id}>
                <div className="zones-list-identity">
                  <span className="zones-list-icon"><FaMapMarkerAlt aria-hidden="true" /></span>
                  <div>
                    <strong>{zone.name}</strong>
                    <span>{zone.code} · {zone.city}, {zone.state}</span>
                    <small>{zone.coveredAreas.join(", ")}</small>
                  </div>
                </div>
                <span className={`zones-status zones-status-${zone.status}`}>
                  {zone.status}
                </span>
                <span className="zones-record-count">Riders: — · Deliveries: —</span>
                <div className="zones-item-actions">
                  <button onClick={() => editZone(zone)} type="button">
                    <FaEdit aria-hidden="true" /> Edit
                  </button>
                  <button
                    onClick={() => toggleZoneStatus(zone.id)}
                    type="button"
                  >
                    {zone.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="zones-empty">
            {zones.length
              ? "No zones match your search and status filter."
              : "No zones loaded. Use the form above to preview a zone; it will not be saved."}
          </p>
        )}
      </section>
    </main>
  );
}
