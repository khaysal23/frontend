import { useState } from "react";
import { FaUserCircle, FaSave } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import {
  departments,
  getProgrammesForDepartment,
  normalizeDepartment,
} from "../../utils/academicData";
import "./StudentProfile.css";

export default function StudentProfile() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const defaultDepartment = normalizeDepartment(user?.department);
  const defaultProgrammes = getProgrammesForDepartment(defaultDepartment);

  const [form, setForm] = useState({
    name: user?.name || "",
    registrationNumber: user?.registrationNumber || "",
    email: user?.email || "",
    department: defaultDepartment,
    year: user?.year || "",
    programme: user?.programme || defaultProgrammes[0] || "",
  });

  const years = ["Year 1", "Year 2", "Year 3", "Year 4"];
  const availableProgrammes = getProgrammesForDepartment(form.department);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      const programmes = getProgrammesForDepartment(value);

      setForm((prev) => ({
        ...prev,
        department: value,
        programme: programmes[0] || "",
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveProfile = (e) => {
    e.preventDefault();

    if (!form.email || !form.department || !form.year || !form.programme) {
      showToast("Please complete all academic information", "warning");
      return;
    }

    const validProgrammes = getProgrammesForDepartment(form.department);

    if (!validProgrammes.includes(form.programme)) {
      showToast("Selected programme does not belong to selected department", "error");
      return;
    }

    localStorage.setItem("studentProfile", JSON.stringify(form));
    showToast("Profile updated successfully");
  };

  return (
    <div className="student-profile-page">
      <PageHeader
        title="Student Profile"
        subtitle="Keep your academic information up to date."
      />

      <div className="profile-layout">
        <div className="profile-summary page-card">
          <div className="profile-avatar">
            <FaUserCircle />
          </div>

          <h2>{form.name || "Student Name"}</h2>
          <p>{form.email || "student email"}</p>

          <div className="profile-badges">
            <span>{form.department || "Department not set"}</span>
            <span>{form.programme || "Programme not set"}</span>
            <span>{form.year || "Year not set"}</span>
          </div>
        </div>

        <form className="profile-form page-card" onSubmit={saveProfile}>
          <div className="section-block">
            <h2>Account Details</h2>
            <p>Name and registration number cannot be changed here.</p>

            <div className="form-grid two">
              <div className="form-group">
                <label>Full Name</label>
                <input name="name" value={form.name} disabled />
              </div>

              <div className="form-group">
                <label>Registration Number</label>
                <input
                  name="registrationNumber"
                  value={form.registrationNumber || "—"}
                  disabled
                />
              </div>
            </div>
          </div>

          <div className="section-block">
            <h2>Academic Information</h2>
            <p>
              Update your university email, department, programme, and year of study.
            </p>

            <div className="form-grid">
              <div className="form-group full">
                <label>University Email *</label>
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@student.udsm.ac.tz"
                />
              </div>

              <div className="form-group">
                <label>Department *</label>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                >
                  <option value="">Select department</option>
                  {departments.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Year of Study *</label>
                <select name="year" value={form.year} onChange={handleChange}>
                  <option value="">Select year</option>
                  {years.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full">
                <label>Degree Programme *</label>
                <select
                  name="programme"
                  value={form.programme}
                  onChange={handleChange}
                  disabled={!form.department}
                >
                  <option value="">Select programme</option>
                  {availableProgrammes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <Button type="submit" icon={<FaSave />}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}