import API_BASE_URL, { getAuthHeaders } from "./api";

export async function getConflicts() {
  const response = await fetch(`${API_BASE_URL}/conflicts`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch conflicts");
  }

  return response.json();
}

export async function resolveConflict(id) {
  const response = await fetch(`${API_BASE_URL}/conflicts/${id}/resolve`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to resolve conflict");
  }

  return response.json();
}

export async function dismissConflict(id) {
  const response = await fetch(`${API_BASE_URL}/conflicts/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to dismiss conflict");
  }
}