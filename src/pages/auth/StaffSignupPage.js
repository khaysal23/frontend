import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaGraduationCap,
  FaEnvelope,
  FaLock,
  FaUserTie,
  FaCheckCircle,
  FaArrowCircleRight,
  FaUser,
} from "react-icons/fa";
import API_BASE_URL from "../../services/api";
import { getErrorMessage } from "../../services/errorHandler";
import "./StaffSignupPage.css";

export default function StaffSignupPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    repeatPassword: "",
    accepted: false,
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const strongPasswordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#])[A-Za-z\d@$!%*?&.#]{8,}$/;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password.trim();
    const repeatPassword = form.repeatPassword.trim();

    if (!fullName || !email || !password || !repeatPassword) {
      setError("Please fill all required fields");
      return;
    }

    if (!strongPasswordRegex.test(password)) {
      setError(
        "Password must contain uppercase, lowercase, number, special character and be at least 8 characters."
      );
      return;
    }

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!form.accepted) {
      setError("Please accept terms of service");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/auth/staff-signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fullName,
          email,
          password,
          role: "lecturer",
        }),
      });

      if (!response.ok) {
        const message = await getErrorMessage(
          response,
          "Failed to create staff account"
        );
        throw new Error(message);
      }

      alert("Staff account created successfully. You can now login.");
      navigate("/");
    } catch (error) {
      console.error(error);
      setError(error.message || "Failed to create staff account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="staff-signup-page">
      <div className="staff-signup-shell">
        <div className="staff-brand-panel">
          <div className="brand-icon">
            <FaGraduationCap />
          </div>

          <h1>COICT TMS</h1>

          <p>
            Create your staff account to access teaching schedules, venue
            updates, session changes, and student notifications.
          </p>

          <div className="brand-points">
            <span>
              <FaCheckCircle /> Teaching timetable access
            </span>

            <span>
              <FaCheckCircle /> Session cancellation and rescheduling
            </span>

            <span>
              <FaCheckCircle /> Real-time student notifications
            </span>
          </div>
        </div>

        <form className="staff-form-panel" onSubmit={handleSubmit}>
          <div className="staff-form-icon">
            <FaUserTie />
          </div>

          <h1>Create Staff Account</h1>
          <p className="staff-subtitle">
            Register to access COICT staff services.
          </p>

          {error && <div className="staff-error">{error}</div>}

          <div className="staff-section-title">
            <h2>Your Credentials</h2>
          </div>

          <label>Full Name</label>
          <div className="staff-input-box">
            <FaUser />
            <input
              name="fullName"
              type="text"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Enter full name"
              required
            />
          </div>

          <label>Staff Email</label>
          <div className="staff-input-box">
            <FaEnvelope />
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="staff@udsm.ac.tz"
              required
            />
          </div>

          <label>Password</label>
          <div className="staff-input-box">
            <FaLock />
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Uppercase, lowercase, number & symbol"
              required
            />
          </div>

          <p className="password-hint">
            Must contain uppercase, lowercase, number, special character and
            minimum 8 characters.
          </p>

          <label>Repeat Password</label>
          <div className="staff-input-box">
            <FaLock />
            <input
              name="repeatPassword"
              type="password"
              value={form.repeatPassword}
              onChange={handleChange}
              placeholder="Repeat password"
              required
            />
          </div>

          <label className="staff-terms-row">
            <input
              name="accepted"
              type="checkbox"
              checked={form.accepted}
              onChange={handleChange}
            />
            <span>
              Accept <b>terms of service</b>
            </span>
          </label>

          <button className="staff-register-btn" type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register"} <FaArrowCircleRight />
          </button>

          <div className="staff-login-link">
            Have an account? <Link to="/">Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}