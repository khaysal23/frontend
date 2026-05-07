import API_BASE_URL, { getAuthHeaders } from "./api";
import { getErrorMessage } from "./errorHandler";

export async function getCourses(programme = "", year = "", semester = "", search = "") {
  const params = new URLSearchParams();

  if (programme) params.append("programme", programme);
  if (year) params.append("year", year);
  if (semester) params.append("semester", semester);
  if (search) params.append("search", search);

  const response = await fetch(`${API_BASE_URL}/courses?${params.toString()}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load courses");
    throw new Error(message);
  }

  return response.json();
}

export async function createCourse(course) {
  const response = await fetch(`${API_BASE_URL}/courses`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(course),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to create course");
    throw new Error(message);
  }

  return response.json();
}

export async function updateCourse(id, course) {
  const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(course),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to update course");
    throw new Error(message);
  }

  return response.json();
}

export async function deleteCourse(id) {
  const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to delete course");
    throw new Error(message);
  }
}