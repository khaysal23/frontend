import API_BASE_URL from "./api";
import { getErrorMessage } from "./errorHandler";

export async function loginUser(credentials) {
  const payload = {
    email: credentials.email?.trim().toLowerCase(),
    password: credentials.password?.trim(),
  };

  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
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
    email: formData.email?.trim().toLowerCase(),
    password: formData.password?.trim(),
    department: formData.department,
    programme: formData.programme,
    year: formData.year,
    semester: formData.semester,
    phone: formData.phone,
    registrationNumber:
      formData.registrationNumber || formData.registration_number,
  };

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

export async function staffSignupUser(formData) {
  const payload = {
    email: formData.email?.trim().toLowerCase(),
    password: formData.password?.trim(),
    department: formData.department || "Not Assigned",
    role: "lecturer",
  };

  const response = await fetch(`${API_BASE_URL}/auth/staff-signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Staff signup failed"
    );
    throw new Error(message);
  }

  return response.json();
}