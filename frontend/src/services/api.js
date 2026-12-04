const API_URL = "http://127.0.0.1:8000";

export async function getMonitors() {
  const response = await fetch(`${API_URL}/monitors/`);

  if (!response.ok) {
    throw new Error("Failed to fetch monitors");
  }

  return response.json();
}