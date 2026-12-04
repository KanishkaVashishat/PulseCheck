import { useCallback, useEffect, useState } from "react";
import { getMonitors } from "./services/api";
import "./App.css";

function App() {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMonitors = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const data = await getMonitors();
      setMonitors(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitors();
  }, [fetchMonitors]);

  const activeCount = monitors.filter(
    (monitor) => monitor.is_active
  ).length;

  const inactiveCount = monitors.length - activeCount;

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
              {monitors.map((monitor) => (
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
                  </div>

                  <span
                    className={
                      monitor.is_active
                        ? "status-active"
                        : "status-inactive"
                    }
                  >
                    <span className="status-dot"></span>
                    {monitor.is_active ? "Monitoring enabled" : "Paused"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;