import API_BASE_URL from "./api";

export async function getRoles() {
  const response = await fetch(`${API_BASE_URL}/roles`);
  if (!response.ok) throw new Error("Failed to fetch roles");
  return response.json();
}

export async function createRole(role) {
  const response = await fetch(`${API_BASE_URL}/roles`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(role),
  });

  if (!response.ok) throw new Error("Failed to create role");
  return response.json();
}

export async function updateRole(id, role) {
  const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(role),
  });

  if (!response.ok) throw new Error("Failed to update role");
  return response.json();
}

export async function deleteRoleById(id) {
  const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Failed to delete role");
}
