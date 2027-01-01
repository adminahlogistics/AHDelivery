"use client";

import { useEffect, useState } from "react";
import { sessionFetch } from "@/lib/session";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLogs = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await sessionFetch("/api/admin/audit-logs", {
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok || result?.success !== true) {
          throw new Error(result?.message || "Could not load audit logs.");
        }
        if (!Array.isArray(result.logs)) {
          throw new Error("The audit log service returned an invalid response.");
        }
        setLogs(result.logs);
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Could not load audit logs."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadLogs();
  }, []);

  return (
    <main className="admin-content">
      <header className="admin-topbar">
        <div className="admin-topbar-spacer" />
        <span className="admin-live-indicator">
          <span />
          System activity
        </span>
      </header>

      <section className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>Audit logs</h1>
          <p className="admin-heading-description">
            Review staff access decisions and administrative activity.
          </p>
        </div>
      </section>

      {error && <p className="admin-user-form-error" role="alert">{error}</p>}

      <section className="admin-user-section" aria-labelledby="audit-log-heading">
        <div className="admin-user-section-heading">
          <div>
            <p className="admin-eyebrow">ACTIVITY</p>
            <h2 id="audit-log-heading">Recent events ({logs.length})</h2>
          </div>
        </div>

        {isLoading ? (
          <p role="status">Loading audit logs…</p>
        ) : logs.length ? (
          <div className="admin-user-table-wrap">
            <table className="admin-user-table">
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Actor</th>
                  <th scope="col">Role</th>
                  <th scope="col">Permission</th>
                  <th scope="col">Outcome</th>
                  <th scope="col">Request</th>
                  <th scope="col">Target</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={`${log.at}-${log.actorId}-${index}`}>
                    <td>{log.at ? new Date(log.at).toLocaleString() : "—"}</td>
                    <td>{log.actorName || log.actorId || "—"}</td>
                    <td>{log.actorRole || "—"}</td>
                    <td>{log.permission || "—"}</td>
                    <td><span className="admin-user-role">{log.outcome || "—"}</span></td>
                    <td>
                      {log.method || "—"} {log.path || ""}
                    </td>
                    <td>{log.target || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-user-empty">
            <h3>No audit events</h3>
            <p>Administrative activity will appear here when recorded.</p>
          </div>
        )}
      </section>
    </main>
  );
}
