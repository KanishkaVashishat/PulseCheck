const API_URL = "http://127.0.0.1:8000";

export async function getMonitors() {
  const response = await fetch(`${API_URL}/monitors/`);

  if (!response.ok) {
    throw new Error("Failed to fetch monitors");
  }

  return response.json();
}


export async function getMonitorChecks(monitorId) {
  const response = await fetch(
    `${API_URL}/monitors/${monitorId}/checks`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch monitor checks");
  }

  return response.json();
}
export async function getIncidents() {
  const response = await fetch(`${API_URL}/incidents`);

  if (!response.ok) {
    throw new Error("Failed to fetch incidents");
  }

  return response.json();
}
export async function createMonitor(monitorData) {
  const response = await fetch(`${API_URL}/monitors`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(monitorData),
  });

  if (!response.ok) {
    throw new Error("Failed to create monitor");
  }

  return response.json();
}
export async function runMonitorCheck(monitorId) {
  const response = await fetch(
    `${API_URL}/monitors/${monitorId}/check`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to run health check");
  }

  return response.json();
}