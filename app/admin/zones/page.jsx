"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaMapMarkerAlt,
  FaSearch,
  FaShippingFast,
  FaUsers,
} from "react-icons/fa";
import { getRiderHub, getRiderHubLabel, RIDER_HUBS } from "@/lib/riderZones";
import { sessionFetch } from "@/lib/session";

const RIDERS_PAGE_SIZE = 50;

async function requestJson(url, options) {
  const response = await sessionFetch(url, options);
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || "The request could not be completed.");
  }
  return result;
}

function getRiderId(rider) {
  return rider.id || rider._id;
}

export default function DeliveryZonesPage() {
  const [riders, setRiders] = useState([]);
  const [coverageByRider, setCoverageByRider] = useState({});
  const [selectedRiderId, setSelectedRiderId] = useState("");
  const [selectedHub, setSelectedHub] = useState("");
  const [query, setQuery] = useState("");
  const [hubFilter, setHubFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingError, setLoadingError] = useState("");
  const [assignmentError, setAssignmentError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRiders = useCallback(async () => {
    setLoading(true);
    setLoadingError("");
    try {
      const firstPage = await requestJson(
        `/api/admin/riders?page=1&pageSize=${RIDERS_PAGE_SIZE}`,
        { cache: "no-store" }
      );
      if (
        !Array.isArray(firstPage.riders) ||
        !Number.isInteger(firstPage.pagination?.totalPages) ||
        firstPage.pagination.totalPages < 0
      ) {
        throw new Error("The rider list response was incomplete.");
      }

      const allRiders = [...firstPage.riders];
      for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
        const pageResult = await requestJson(
          `/api/admin/riders?page=${page}&pageSize=${RIDERS_PAGE_SIZE}`,
          { cache: "no-store" }
        );
        if (!Array.isArray(pageResult.riders)) {
          throw new Error("The rider list response was incomplete.");
        }
        allRiders.push(...pageResult.riders);
      }

      if (allRiders.some((rider) => !getRiderId(rider))) {
        throw new Error("A rider record is missing its profile ID.");
      }

      setRiders(
        allRiders
          .map((rider) => ({
            ...rider,
            id: getRiderId(rider),
            zone: getRiderHub(rider.zone),
          }))
          .sort((left, right) =>
            String(left.name || "").localeCompare(String(right.name || ""))
          )
      );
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

  const selectedRider = riders.find((rider) => rider.id === selectedRiderId);
  const assignedRiders = useMemo(
    () => riders.filter((rider) => getRiderHub(rider.zone)),
    [riders]
  );
  const visibleRiders = useMemo(() => {
    const search = query.trim().toLowerCase();
    return assignedRiders.filter((rider) => {
      const hub = getRiderHub(rider.zone);
      const matchesHub = hubFilter === "all" || hub === hubFilter;
      const matchesSearch =
        !search ||
        [rider.name, rider.email, rider.phone, hub]
          .some((value) => String(value || "").toLowerCase().includes(search));
      return matchesHub && matchesSearch;
    });
  }, [assignedRiders, hubFilter, query]);

  const assignHub = async (event) => {
    event.preventDefault();
    setAssignmentError("");
    setNotice("");

    if (!selectedRiderId || !selectedHub) {
      setAssignmentError("Select a rider and delivery hub.");
      return;
    }

    setSaving(true);
    try {
      const result = await requestJson(
        `/api/admin/riders/${encodeURIComponent(selectedRiderId)}/zone`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ zone: selectedHub }),
        }
      );
      if (
        !result.zone ||
        getRiderHub(result.zone) !== selectedHub ||
        !Array.isArray(result.zone.coveredAreas)
      ) {
        throw new Error("The hub assignment response was incomplete.");
      }
      const assignedHub = getRiderHub(result.zone);
      const assignedAreas = result.zone.coveredAreas;
      const riderName = selectedRider?.name || "Rider";

      setRiders((current) =>
        current.map((rider) =>
          rider.id === selectedRiderId
            ? { ...rider, zone: assignedHub }
            : rider
        )
      );
      setCoverageByRider((current) => ({
        ...current,
        [selectedRiderId]: assignedAreas,
      }));
      setNotice(`${riderName} is assigned to the ${getRiderHubLabel(assignedHub)} hub.`);
    } catch (error) {
      setAssignmentError(
        error instanceof Error ? error.message : "Could not assign this delivery hub."
      );
    } finally {
      setSaving(false);
    }
  };

  const setRiderForReassignment = (rider) => {
    setSelectedRiderId(rider.id);
    setSelectedHub(getRiderHub(rider.zone));
    setAssignmentError("");
    setNotice("");
  };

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
            Assign a supported delivery hub to a rider and review its coverage.
          </p>
        </div>
      </section>

      {notice && <p className="admin-user-notice" role="status">{notice}</p>}
      {loadingError && (
        <div>
          <p className="admin-booking-error" role="alert">{loadingError}</p>
          <button className="zones-secondary-button" onClick={loadRiders} type="button">
            Try again
          </button>
        </div>
      )}

      <section className="zones-overview zones-overview-compact" aria-label="Zone overview">
        <article>
          <FaMapMarkerAlt aria-hidden="true" />
          <span>Supported hubs</span>
          <strong>{RIDER_HUBS.length}</strong>
        </article>
        <article>
          <FaUsers aria-hidden="true" />
          <span>Assigned riders</span>
          <strong>{assignedRiders.length}</strong>
        </article>
        <article>
          <FaShippingFast aria-hidden="true" />
          <span>Riders without a hub</span>
          <strong>{riders.length - assignedRiders.length}</strong>
        </article>
      </section>

      <section className="zones-management-grid">
        <section className="zones-panel" aria-labelledby="zone-assignment-title">
          <div className="zones-panel-heading">
            <div>
              <p className="admin-eyebrow">RIDER MANAGEMENT</p>
              <h2 id="zone-assignment-title">Assign a delivery hub</h2>
            </div>
            <FaUsers aria-hidden="true" />
          </div>
          <form className="zones-form zones-assignment-form" onSubmit={assignHub}>
            <label>
              Rider
              <select
                disabled={loading || riders.length === 0}
                onChange={(event) => {
                  const riderId = event.target.value;
                  const rider = riders.find((item) => item.id === riderId);
                  setSelectedRiderId(riderId);
                  setSelectedHub(getRiderHub(rider?.zone));
                  setAssignmentError("");
                  setNotice("");
                }}
                required
                value={selectedRiderId}
              >
                <option value="">Select a rider</option>
                {riders.map((rider) => (
                  <option key={rider.id} value={rider.id}>
                    {rider.name} · {rider.email}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Delivery hub
              <select
                disabled={loading || riders.length === 0}
                onChange={(event) => setSelectedHub(event.target.value)}
                required
                value={selectedHub}
              >
                <option value="">Select a hub</option>
                {RIDER_HUBS.map((hub) => (
                  <option key={hub.id} value={hub.id}>{hub.label}</option>
                ))}
              </select>
            </label>
            {selectedRider && (
              <p className="zones-current-assignment zones-field-wide">
                Current hub: <strong>{getRiderHubLabel(selectedRider.zone)}</strong>
              </p>
            )}
            {assignmentError && (
              <p className="admin-booking-error zones-field-wide" role="alert">
                {assignmentError}
              </p>
            )}
            <button
              className="admin-action-button zones-field-wide"
              disabled={
                loading ||
                saving ||
                !selectedRiderId ||
                !selectedHub ||
                getRiderHub(selectedRider?.zone) === selectedHub
              }
              type="submit"
            >
              {saving
                ? "Saving assignment…"
                : selectedRider && getRiderHub(selectedRider.zone) === selectedHub
                  ? "Already assigned"
                  : selectedRider && getRiderHub(selectedRider.zone)
                    ? "Reassign hub"
                    : "Assign hub"}
            </button>
          </form>
          <p className="zones-help-text">
            The backend assigns one hub per rider and automatically returns its
            covered areas. Individual city selection and multiple hubs are not
            supported by the current API.
          </p>
          {selectedRider && coverageByRider[selectedRider.id]?.length > 0 && (
            <div className="zones-coverage-result" role="status">
              <strong>Areas covered for this hub</strong>
              <ul className="zones-area-list">
                {coverageByRider[selectedRider.id].map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>
          )}
          {!loading && !loadingError && riders.length === 0 && (
            <p className="zones-empty-small">No rider accounts are available to assign.</p>
          )}
        </section>

        <section className="zones-panel" aria-labelledby="supported-hubs-title">
          <div className="zones-panel-heading">
            <div>
              <p className="admin-eyebrow">BACKEND SUPPORTED</p>
              <h2 id="supported-hubs-title">Available hubs</h2>
            </div>
            <FaMapMarkerAlt aria-hidden="true" />
          </div>
          <div className="zones-hub-list">
            {RIDER_HUBS.map((hub) => {
              const riderCount = riders.filter(
                (rider) => getRiderHub(rider.zone) === hub.id
              ).length;
              return (
                <article className="zones-hub-card" key={hub.id}>
                  <span className="zones-list-icon">
                    <FaMapMarkerAlt aria-hidden="true" />
                  </span>
                  <div>
                    <strong>{hub.label}</strong>
                    <span>{riderCount} {riderCount === 1 ? "rider" : "riders"} assigned</span>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="zones-help-text">
            Hub coverage is managed by the backend and appears after a rider is assigned.
          </p>
        </section>
      </section>

      <section className="zones-panel zones-list-panel" aria-labelledby="zones-list-title">
        <div className="zones-panel-heading zones-list-heading">
          <div>
            <p className="admin-eyebrow">CURRENT ASSIGNMENTS</p>
            <h2 id="zones-list-title">Riders by hub</h2>
          </div>
          <div className="zones-list-controls">
            <label className="zones-search">
              <FaSearch aria-hidden="true" />
              <span className="rider-portal-sr-only">Search riders</span>
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search rider"
                value={query}
              />
            </label>
            <select
              aria-label="Filter riders by hub"
              onChange={(event) => setHubFilter(event.target.value)}
              value={hubFilter}
            >
              <option value="all">All hubs</option>
              {RIDER_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>{hub.label}</option>
              ))}
            </select>
          </div>
        </div>
        {loading && <p className="admin-booking-empty">Loading rider assignments…</p>}
        {!loading && !loadingError && visibleRiders.length > 0 && (
          <div className="zones-list">
            {visibleRiders.map((rider) => {
              const areas = coverageByRider[rider.id] || [];
              return (
                <article className="zones-list-item" key={rider.id}>
                  <div className="zones-list-identity">
                    <span className="zones-list-icon">
                      <FaUsers aria-hidden="true" />
                    </span>
                    <div>
                      <strong>{rider.name}</strong>
                      <span>{rider.email}</span>
                      {areas.length > 0 && <small>{areas.join(", ")}</small>}
                    </div>
                  </div>
                  <span className="zones-status">{getRiderHubLabel(rider.zone)}</span>
                  <span className="zones-record-count">
                    {areas.length > 0
                      ? `${areas.length} covered areas`
                      : "Hub coverage managed by backend"}
                  </span>
                  <div className="zones-item-actions">
                    <button
                      disabled={saving}
                      onClick={() => setRiderForReassignment(rider)}
                      type="button"
                    >
                      Reassign
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        {!loading && !loadingError && visibleRiders.length === 0 && (
          <p className="zones-empty">
            {assignedRiders.length === 0
              ? "No riders have a hub assignment yet."
              : "No assigned riders match your search and hub filter."}
          </p>
        )}
      </section>
    </main>
  );
}
