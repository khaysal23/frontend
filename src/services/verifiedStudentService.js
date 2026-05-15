import API_BASE_URL from "./api";
import { getErrorMessage } from "./errorHandler";

export async function uploadVerifiedStudentsExcel(file) {
  const formData = new FormData();
  formData.append("file", file);

  const savedUser = localStorage.getItem("user");
  const user = savedUser ? JSON.parse(savedUser) : null;

  const response = await fetch(`${API_BASE_URL}/verified-students/upload`, {
    method: "POST",
    headers: {
      Authorization: user?.token ? `Bearer ${user.token}` : "",
    },
    body: formData,
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to upload Excel file");
    throw new Error(message);
  }

  return response.text();
}