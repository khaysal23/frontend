import API_BASE_URL from "./api";
import { getErrorMessage } from "./errorHandler";

export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Login failed");
    throw new Error(message);
  }

  return response.json();
}

export async function signupUser(formData) {
  const payload = {
    name: formData.name,
    email: formData.email,
    password: formData.password,
    department: formData.department,
    programme: formData.programme,
    year: formData.year,
    semester: formData.semester,
    phone: formData.phone,
    registrationNumber:
      formData.registrationNumber || formData.registration_number,
  };

  console.log("SIGNUP PAYLOAD:", payload);

  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Signup failed");
    throw new Error(message);
  }

  return response.json();
}