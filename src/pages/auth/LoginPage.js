import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FaGraduationCap,
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import "./LoginPage.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const email = form.email.trim().toLowerCase();
      const password = form.password.trim();

      const user = await login(email, password);

      if (user.role === "admin") navigate("/admin");
      else if (user.role === "lecturer") navigate("/lecturer");
      else if (user.role === "student") navigate("/student");
      else navigate("/");
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      setError(error.message || "Invalid email or password");
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-brand-panel">
          <div className="brand-icon">
            <FaGraduationCap />
          </div>

          <h2>COICT TMS</h2>
          <p>
            A smart timetable management system for students, lecturers and
            administrators.
          </p>

          <div className="brand-points">
            <span>Real-time notifications</span>
            <span>Venue conflict detection</span>
            <span>Role-based access</span>
          </div>
        </div>

        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-logo">
            <FaGraduationCap />
          </div>

          <h1>Welcome Back</h1>
          <p className="login-subtitle">Sign in to COICT Timetable System</p>

          {error && <div className="login-error">{error}</div>}

          <label>Email Address</label>
          <div className="input-box">
            <FaEnvelope />
            <input
              type="email"
              name="email"
              placeholder="admin@udsm.ac.tz"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Password</label>
          <div className="input-box password-box">
            <FaLock />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <button className="login-btn" type="submit">
            Sign In
          </button>

          <div className="signup-link">
            New student or staff? <Link to="/signup-options">Create an account</Link>
          </div>

          <div className="demo-text">
            <strong>Demo Accounts</strong>
            <span>Admin: admin@udsm.ac.tz / admin123</span>
            <span>Lecturer: mwanga@udsm.ac.tz / lecturer123</span>
          </div>
        </form>
      </div>
    </div>
  );
}