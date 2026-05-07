import API_BASE_URL from "./api";
import { getErrorMessage } from "./errorHandler";

export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: credentials.email.trim(),
      password: credentials.password,
    }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Invalid email or password");
    throw new Error(message);
  }

  return response.json();
}

export async function signupUser(data) {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: data.name,
      email: data.email.trim(),
      department: data.department,
      programme: data.programme,
      year: data.year,
      password: data.password,
    }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Signup failed");
    throw new Error(message);
  }

  return response.json();
}