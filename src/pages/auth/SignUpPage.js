import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  departments,
  getProgrammesForDepartment,
  normalizeDepartment,
} from "../../utils/academicData";
import "./SignUpPage.css";

export default function SignUpPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    programme: "",
    year: "",
    registrationNumber: "",
  });

  const [error, setError] = useState("");

  const years = ["Year 1", "Year 2", "Year 3", "Year 4"];

  const availableProgrammes = form.department
    ? getProgrammesForDepartment(form.department)
    : [];

  const isStrongPassword = (password) => {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    );
  };

  const isValidRegistrationNumber = (value) => {
    return /^\d{4}-\d{2}-\d{5}$/.test(value);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      setForm({
        ...form,
        department: normalizeDepartment(value),
        programme: "",
      });
      setError("");
      return;
    }

    setForm({ ...form, [name]: value });
    setError("");
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!isValidRegistrationNumber(form.registrationNumber)) {
      setError("Registration number must follow this format: 2023-04-00001");
      return;
    }

    if (!isStrongPassword(form.password)) {
      setError(
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
      );
      return;
    }

    if (!availableProgrammes.includes(form.programme)) {
      setError("Selected programme does not belong to the selected department.");
      return;
    }

    try {
      await signup({
        ...form,
        registration_number: form.registrationNumber,
      });

      navigate("/student");
    } catch {
      setError("Failed to create account");
    }
  };

  return (
    <div className="signup-page">
      <form className="signup-card" onSubmit={handleSignup}>
        <h1>Create Student Account</h1>
        <p>Register to access your timetable features</p>

        {error && <div className="signup-error">{error}</div>}

        <label>Full Name</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter full name"
          required
        />

        <label>Registration Number</label>
        <input
          name="registrationNumber"
          value={form.registrationNumber}
          onChange={handleChange}
          placeholder="2023-04-00001"
          required
        />

        <label>University Email</label>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="name@student.udsm.ac.tz"
          required
        />

        <label>Password</label>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="At least 8 characters, e.g. Khairat@2026"
          required
        />

        <div className="password-rules">
          Password must contain uppercase, lowercase, number, and special character.
        </div>

        <label>Department</label>
        <select
          name="department"
          value={form.department}
          onChange={handleChange}
          required
        >
          <option value="">Select department</option>
          {departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>

        <label>Programme</label>
        <select
          name="programme"
          value={form.programme}
          onChange={handleChange}
          required
          disabled={!form.department}
        >
          <option value="">
            {form.department ? "Select programme" : "Select department first"}
          </option>

          {availableProgrammes.map((programme) => (
            <option key={programme} value={programme}>
              {programme}
            </option>
          ))}
        </select>

        <label>Year of Study</label>
        <select name="year" value={form.year} onChange={handleChange} required>
          <option value="">Select year</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <button type="submit">Create Account</button>

        <div className="signin-link">
          Already have an account? <Link to="/">Sign in</Link>
        </div>
      </form>
    </div>
  );
}