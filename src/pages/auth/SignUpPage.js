import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FaGraduationCap,
  FaUser,
  FaEnvelope,
  FaLock,
  FaIdCard,
  FaUniversity,
  FaBookOpen,
  FaCalendarAlt,
  FaPhoneAlt,
  FaBell,
  FaSms,
  FaDoorOpen,
} from "react-icons/fa";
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
    semester: "",
    phone: "",
    registrationNumber: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const years = ["Year 1", "Year 2", "Year 3", "Year 4"];
  const semesters = ["Semester 1", "Semester 2"];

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

  const normalizePhone = (value) => {
    return value.replace(/\s+/g, "").replace("+", "");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      setForm((prev) => ({
        ...prev,
        department: normalizeDepartment(value),
        programme: "",
      }));
      setError("");
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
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

    if (!form.semester) {
      setError("Please select semester.");
      return;
    }

    try {
      setLoading(true);

      await signup({
        ...form,
        phone: normalizePhone(form.phone),
        registration_number: form.registrationNumber,
      });

      navigate("/student");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-shell">
        <aside className="signup-brand-panel">
          <div className="brand-icon">
            <FaGraduationCap />
          </div>

          <h1>COICT TMS</h1>
          <p>
            Create your student account and access your semester timetable,
            notifications, venue updates, and SMS alerts.
          </p>

          <div className="brand-feature-list">
            <div>
              <FaBell />
              <span>Targeted timetable notifications</span>
            </div>

            <div>
              <FaSms />
              <span>SMS alerts for affected students</span>
            </div>

            <div>
              <FaDoorOpen />
              <span>Free venue and event updates</span>
            </div>
          </div>
        </aside>

        <form className="signup-card" onSubmit={handleSignup}>
          <div className="signup-header">
            <div className="signup-header-icon">
              <FaGraduationCap />
            </div>

            <div>
              <h2>Create Student Account</h2>
              <p>Register to access COICT timetable services.</p>
            </div>
          </div>

          {error && <div className="signup-error">{error}</div>}

          <div className="signup-section">
            <h3>Personal Information</h3>

            <div className="signup-grid">
              <div className="input-group">
                <label>Full Name</label>
                <div className="input-wrap">
                  <FaUser />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Registration Number</label>
                <div className="input-wrap">
                  <FaIdCard />
                  <input
                    name="registrationNumber"
                    value={form.registrationNumber}
                    onChange={handleChange}
                    placeholder="2023-04-00001"
                    required
                  />
                </div>
              </div>

              <div className="input-group full">
                <label>University Email</label>
                <div className="input-wrap">
                  <FaEnvelope />
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@student.udsm.ac.tz"
                    required
                  />
                </div>
              </div>

              <div className="input-group full">
                <label>Phone Number</label>
                <div className="input-wrap">
                  <FaPhoneAlt />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="255712345678"
                  />
                </div>
                <small>Used for SMS alerts when your class is changed.</small>
              </div>
            </div>
          </div>

          <div className="signup-section">
            <h3>Academic Information</h3>

            <div className="signup-grid">
              <div className="input-group full">
                <label>Department</label>
                <div className="input-wrap">
                  <FaUniversity />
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
                </div>
              </div>

              <div className="input-group full">
                <label>Programme</label>
                <div className="input-wrap">
                  <FaBookOpen />
                  <select
                    name="programme"
                    value={form.programme}
                    onChange={handleChange}
                    required
                    disabled={!form.department}
                  >
                    <option value="">
                      {form.department
                        ? "Select programme"
                        : "Select department first"}
                    </option>

                    {availableProgrammes.map((programme) => (
                      <option key={programme} value={programme}>
                        {programme}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Year of Study</label>
                <div className="input-wrap">
                  <FaCalendarAlt />
                  <select
                    name="year"
                    value={form.year}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select year</option>
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Semester</label>
                <div className="input-wrap">
                  <FaCalendarAlt />
                  <select
                    name="semester"
                    value={form.semester}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select semester</option>
                    {semesters.map((semester) => (
                      <option key={semester} value={semester}>
                        {semester}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="signup-section">
            <h3>Security</h3>

            <div className="input-group full">
              <label>Password</label>
              <div className="input-wrap">
                <FaLock />
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 8 characters, e.g. Khairat@2026"
                  required
                />
              </div>

              <small>
                Password must contain uppercase, lowercase, number, and special
                character.
              </small>
            </div>
          </div>

          <button className="signup-submit" type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <div className="signin-link">
            Already have an account? <Link to="/">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}