import API_BASE_URL, { getAuthHeaders } from "./api";
import { getErrorMessage } from "./errorHandler";

export async function getNotifications() {
  const response = await fetch(`${API_BASE_URL}/notifications`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load notifications");
    throw new Error(message);
  }

  const data = await response.json();

  return data.map((item) => ({
    ...item,
    read: item.readStatus ?? item.read ?? false,
  }));
}

export async function markAllNotificationsRead() {
  const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to mark notifications as read");
    throw new Error(message);
  }

  const data = await response.json();

  return data.map((item) => ({
    ...item,
    read: item.readStatus ?? item.read ?? false,
  }));
}