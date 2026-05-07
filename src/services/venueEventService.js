import API_BASE_URL, { getAuthHeaders } from "./api";

export async function getVenueEvents() {
  const response = await fetch(`${API_BASE_URL}/venue-events`);
  if (!response.ok) throw new Error("Failed to fetch venue events");
  return response.json();
}

export async function createVenueEvent(event) {
  const response = await fetch(`${API_BASE_URL}/venue-events`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(event),
  });

  if (!response.ok) throw new Error("Failed to create venue event");
  return response.json();
}

export async function deleteVenueEventById(id) {
  const response = await fetch(`${API_BASE_URL}/venue-events/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Failed to delete venue event");
}