import API_BASE_URL, { getAuthHeaders } from "./api";
import { getErrorMessage } from "./errorHandler";

export async function getVenues(search = "") {
  const params = new URLSearchParams();

  if (search) {
    params.append("search", search);
  }

  const response = await fetch(`${API_BASE_URL}/venues?${params.toString()}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load venues");
    throw new Error(message);
  }

  return response.json();
}

export async function getAvailableVenues() {
  const response = await fetch(`${API_BASE_URL}/venues/available`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load available venues");
    throw new Error(message);
  }

  return response.json();
}

export async function getFreeVenues(day, time, date) {
  const params = new URLSearchParams();

  params.append("day", day);
  params.append("time", time);
  params.append("date", date);

  const response = await fetch(`${API_BASE_URL}/free-venues?${params.toString()}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load free venues");
    throw new Error(message);
  }

  return response.json();
}

export async function createVenue(venue) {
  const response = await fetch(`${API_BASE_URL}/venues`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(venue),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to create venue");
    throw new Error(message);
  }

  return response.json();
}

export async function updateVenueStatus(id, status) {
  const response = await fetch(`${API_BASE_URL}/venues/${id}/status?status=${encodeURIComponent(status)}`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to update venue status");
    throw new Error(message);
  }

  return response.json();
}

export async function deleteVenueById(id) {
  const response = await fetch(`${API_BASE_URL}/venues/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to delete venue");
    throw new Error(message);
  }
}