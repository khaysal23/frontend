import API_BASE_URL, { getAuthHeaders } from "./api";
import { getErrorMessage } from "./errorHandler";

export async function getMyCourses() {
  const response = await fetch(`${API_BASE_URL}/my-courses`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load my courses");
    throw new Error(message);
  }

  return response.json();
}

export async function addMyCourse(courseId) {
  const response = await fetch(`${API_BASE_URL}/my-courses/${courseId}`, {
    method: "POST",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to add course");
    throw new Error(message);
  }

  return response.json();
}

export async function removeMyCourse(courseId) {
  const response = await fetch(`${API_BASE_URL}/my-courses/${courseId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to remove course");
    throw new Error(message);
  }
}