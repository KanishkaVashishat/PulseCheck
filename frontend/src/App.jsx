
import { useCallback, useEffect, useState } from "react";
import {
  getMonitors,
  getMonitorChecks,
  getIncidents,
  createMonitor,
  runMonitorCheck
} from "./services/api";
import "./App.css";

function App() {
  const [monitors, setMonitors] = useState([]);
  const [healthChecks, setHealthChecks] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [incidents, setIncidents] = useState([]);
  const [monitorName, setMonitorName] = useState("");
  const [monitorUrl, setMonitorUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [checkingMonitorId, setCheckingMonitorId] = useState(null);
  const [checkError, setCheckError] = useState("");

  const fetchMonitors = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const data = await getMonitors();
      setMonitors(data);
      const incidentData = await getIncidents();
      setIncidents(incidentData);

      // Fetch latest health check for every monitor
      const results = await Promise.all(
        data.map(async (monitor) => {
          try {
            const checks = await getMonitorChecks(monitor.id);

            return [monitor.id, checks.length > 0 ? checks[0] : null];
          } catch (err) {
            return [monitor.id, { error: err.message }];
          }
        })
      );

      setHealthChecks(Object.fromEntries(results));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitors();
  }, [fetchMonitors]);

  const handleAddMonitor = async (e) => {
  e.preventDefault();

  try {
    setSubmitting(true);
    setFormError("");

    await createMonitor({
      name: monitorName,
      url: monitorUrl
    });

    setMonitorName("");
    setMonitorUrl("");

    await fetchMonitors();

  } catch (err) {
    setFormError(err.message);
  } finally {
    setSubmitting(false);
  }
};

const handleRunCheck = async (monitorId) => {
  try {
    setCheckingMonitorId(monitorId);
    setCheckError("");

    await runMonitorCheck(monitorId);

    await fetchMonitors();

  } catch (err) {
    setCheckError(err.message);
  } finally {
    setCheckingMonitorId(null);
  }
};

  const activeCount = monitors.filter(
    (monitor) => monitor.is_active
  ).length;

  const inactiveCount = monitors.length - activeCount;

  const latestChecks = Object.values(healthChecks);

  const healthyCount = latestChecks.filter(
    (check) => check && check.is_success === true
  ).length;

  const downCount = latestChecks.filter(
    (check) => check && check.is_success === false
  ).length;
const openIncidentCount = incidents.filter(
  (incident) => !incident.is_resolved
).length;
  const formatDate = (date) => {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>PulseCheck</h2>

        <nav>
          <p className="active">Dashboard</p>
          <p>Monitors</p>
          <p>Incidents</p>
          <p>Settings</p>
        </nav>

        <div className="sidebar-footer">
          Website Monitoring Platform
        </div>
      </aside>

      <main className="main">
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Monitor your websites and track their health.</p>
          </div>

          <button
            className="refresh-button"
            onClick={fetchMonitors}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "↻ Refresh"}
          </button>
        </header>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={fetchMonitors}>Try again</button>
          </div>
        )}
        {checkError && (
  <div className="error-message">
    {checkError}
  </div>
)}

        <section className="stats">
          <div className="card">
            <h3>Total Monitors</h3>
            <h2>{monitors.length}</h2>
          </div>

          <div className="card">
            <h3>Active Monitors</h3>
            <h2>{activeCount}</h2>
          </div>

          <div className="card">
            <h3>Inactive Monitors</h3>
            <h2>{inactiveCount}</h2>
          </div>

          <div className="card">
            <h3>Healthy Websites</h3>
            <h2>{healthyCount}</h2>
          </div>

          <div className="card">
            <h3>Down Websites</h3>
            <h2>{downCount}</h2>
          </div>
          <div className="card">
  <h3>Open Incidents</h3>
  <h2>{openIncidentCount}</h2>
</div>
        </section>
        <section className="card add-monitor-section">
  <div className="section-header">
    <div>
      <h2>Add New Monitor</h2>
      <p>Register a website to start monitoring it.</p>
    </div>
  </div>

  <form onSubmit={handleAddMonitor} className="monitor-form">
    <input
      type="text"
      placeholder="Monitor Name"
      value={monitorName}
      onChange={(e) => setMonitorName(e.target.value)}
      required
    />

    <input
      type="url"
      placeholder="Website URL (https://example.com)"
      value={monitorUrl}
      onChange={(e) => setMonitorUrl(e.target.value)}
      required
    />

    <button type="submit" disabled={submitting}>
      {submitting ? "Adding..." : "Add Monitor"}
    </button>
  </form>

  {formError && (
    <p className="error-message">{formError}</p>
  )}
</section>

        <section className="card monitor-section">
          <div className="section-header">
            <div>
              <h2>Website Monitors</h2>
              <p>Your registered websites</p>
            </div>

            <span className="monitor-count">
              {monitors.length} monitors
            </span>
          </div>

          {loading ? (
            <p className="message">Loading monitors...</p>
          ) : monitors.length === 0 ? (
            <p className="message">No monitors found.</p>
          ) : (
            <div className="monitor-list">
              {monitors.map((monitor) => {
                const check = healthChecks[monitor.id];

                let healthStatus = "No health data";
                let healthClass = "status-unknown";

                if (check?.error) {
                  healthStatus = "Check unavailable";
                } else if (check) {
                  healthStatus = check.is_success
                    ? "Healthy"
                    : "Down";

                  healthClass = check.is_success
                    ? "status-healthy"
                    : "status-down";
                }

                return (
                  <div className="monitor-item" key={monitor.id}>
                    <div className="monitor-info">
                      <h3>{monitor.name}</h3>

                      <a
                        href={monitor.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {monitor.url}
                      </a>

                      <p className="health-details">
                        {check && !check.error ? (
                          <>
                            HTTP: {check.status_code ?? "N/A"}
                            {" · "}
                            Response:{" "}
                            {check.response_time != null
                              ? `${check.response_time} ms`
                              : "N/A"}
                            {" · "}
                            Last checked:{" "}
                            {formatDate(check.checked_at)}
                          </>
                        ) : check?.error ? (
                          check.error
                        ) : (
                          "No health checks recorded yet."
                        )}
                      </p>
                    </div>

                    <div className="monitor-status-group">
                      <span
                        className={
                          monitor.is_active
                            ? "status-active"
                            : "status-inactive"
                        }
                      >
                        <span className="status-dot"></span>
                        {monitor.is_active
                          ? "Monitoring enabled"
                          : "Paused"}
                      </span>

                      <span className={`health-status ${healthClass}`}>
                        {healthStatus}
                      </span>
                      <button
  className="check-button"
  onClick={() => handleRunCheck(monitor.id)}
  disabled={checkingMonitorId !== null}
>
  {checkingMonitorId === monitor.id
    ? "Checking..."
    : "Check Now"}
</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <section className="card incident-section">
  <div className="section-header">
    <div>
      <h2>Incident History</h2>
      <p>Recent website incidents</p>
    </div>
    <span className="monitor-count">
      {incidents.length} incidents
    </span>
  </div>

  {incidents.length === 0 ? (
    <p className="message">No incidents recorded.</p>
  ) : (
    <div className="monitor-list">
      {incidents.map((incident) => (
        <div className="monitor-item incident-item" key={incident.id}>
          <div className="monitor-info">
            <h3>{incident.monitor_name}</h3>
            <a
              href={incident.monitor_url}
              target="_blank"
              rel="noreferrer"
            >
              {incident.monitor_url}
            </a>
            <p className="health-details">
              Started: {formatDate(incident.started_at)}
            </p>
            {incident.resolved_at && (
              <p className="health-details">
                Resolved: {formatDate(incident.resolved_at)}
              </p>
            )}
          </div>

          <span className={`health-status ${
            incident.is_resolved ? "status-healthy" : "status-down"
          }`}>
            {incident.is_resolved ? "Resolved" : "Open"}
          </span>
        </div>
      ))}
    </div>
  )}
</section>

        <p className="data-note">
          Website health reflects the latest recorded health check,
          not necessarily its live status.
        </p>
      </main>
    </div>
  );
}

export default App;
