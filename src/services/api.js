const API_BASE_URL = "http://localhost:8080/api";

export function getAuthHeaders() {
  const savedUser = localStorage.getItem("user");

  if (!savedUser) {
    return {
      "Content-Type": "application/json",
    };
  }

  const user = JSON.parse(savedUser);

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${user.token}`,
  };
}

export default API_BASE_URL;