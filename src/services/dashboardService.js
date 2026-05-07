import API_BASE_URL, { getAuthHeaders } from "./api";

export async function getAdminDashboardSummary() {
  const response = await fetch(`${API_BASE_URL}/dashboard/admin`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard summary");
  }

  return response.json();
}