const API_BASE_URL = "http://localhost:8080/api";

export function getAuthHeaders() {
  try {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      return {
        "Content-Type": "application/json",
      };
    }

    const user = JSON.parse(savedUser);

    if (!user?.token) {
      return {
        "Content-Type": "application/json",
      };
    }

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${user.token}`,
    };
  } catch (error) {
    console.error("Auth header error:", error);

    return {
      "Content-Type": "application/json",
    };
  }
}

export default API_BASE_URL;