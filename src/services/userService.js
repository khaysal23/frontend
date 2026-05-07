import API_BASE_URL, { getAuthHeaders } from "./api";
import { getErrorMessage } from "./errorHandler";

export async function getUsers(role = "") {
  const url = role
    ? `${API_BASE_URL}/users?role=${encodeURIComponent(role)}`
    : `${API_BASE_URL}/users`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load users");
    throw new Error(message);
  }

  return response.json();
}

export async function getLecturers() {
  const users = await getUsers();

  return users.filter((user) => {
    const role = String(user.role || "").toLowerCase().trim();

    return (
      role === "lecturer" ||
      role === "role_lecturer" ||
      role === "lecture"
    );
  });
}

export async function createUser(user) {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(user),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to create user");
    throw new Error(message);
  }

  return response.json();
}

export async function toggleUserStatus(id) {
  const response = await fetch(`${API_BASE_URL}/users/${id}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to update user status");
    throw new Error(message);
  }

  return response.json();
}

export async function deleteUserById(id) {
  const response = await fetch(`${API_BASE_URL}/users/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to delete user");
    throw new Error(message);
  }
}