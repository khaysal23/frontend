import { useMemo, useState } from "react";
import {
  FaUser,
  FaSave,
  FaCamera,
  FaEnvelope,
  FaPhoneAlt,
  FaUniversity,
  FaBookOpen,
  FaCalendarAlt,
  FaIdCard,
  FaCheckCircle,
} from "react-icons/fa";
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

const years = ["Year 1", "Year 2", "Year 3", "Year 4"];
const semesters = ["Semester 1", "Semester 2"];

export default function StudentProfile() {
  const { user, updateLoggedInUser } = useAuth();
  const { showToast } = useToast();

  const profileKey = user?.id
    ? `studentProfile_${user.id}`
    : "studentProfile_guest";

  const photoKey = user?.id
    ? `studentProfilePhoto_${user.id}`
    : "studentProfilePhoto_guest";

  const savedProfile = JSON.parse(localStorage.getItem(profileKey) || "{}");
  const savedPhoto = localStorage.getItem(photoKey) || "";

  const defaultDepartment = normalizeDepartment(
    savedProfile.department || user?.department || ""
  );

  const defaultProgrammes = getProgrammesForDepartment(defaultDepartment);

  const [photo, setPhoto] = useState(savedPhoto);

  const [form, setForm] = useState({
    name: savedProfile.name || user?.name || "",
    registrationNumber:
      savedProfile.registrationNumber || user?.registrationNumber || "",
    email: savedProfile.email || user?.email || "",
    phone: savedProfile.phone || user?.phone || "",
    department: defaultDepartment,
    programme:
      savedProfile.programme || user?.programme || defaultProgrammes[0] || "",
    year: savedProfile.year || user?.year || "",
    semester: savedProfile.semester || user?.semester || "Semester 1",
  });

  const availableProgrammes = useMemo(() => {
    return getProgrammesForDepartment(form.department);
  }, [form.department]);

  const initials = useMemo(() => {
    return (
      form.name
        ?.split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "ST"
    );
  }, [form.name]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      const programmes = getProgrammesForDepartment(value);

      setForm((prev) => ({
        ...prev,
        department: value,
        programme: programmes.includes(prev.programme)
          ? prev.programme
          : programmes[0] || "",
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file", "warning");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("Image should be less than 2MB", "warning");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      const image = reader.result;
      setPhoto(image);
      localStorage.setItem(photoKey, image);
      showToast("Profile photo updated");
    };

    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhoto("");
    localStorage.removeItem(photoKey);
    showToast("Profile photo removed");
  };

  const saveProfile = (e) => {
    e.preventDefault();

    if (
      !form.email ||
      !form.department ||
      !form.programme ||
      !form.year ||
      !form.semester
    ) {
      showToast("Please complete all required academic information", "warning");
      return;
    }

    const validProgrammes = getProgrammesForDepartment(form.department);

    if (!validProgrammes.includes(form.programme)) {
      showToast(
        "Selected programme does not belong to selected department",
        "error"
      );
      return;
    }

    localStorage.setItem(profileKey, JSON.stringify(form));

    updateLoggedInUser({
      name: form.name,
      email: form.email,
      phone: form.phone,
      department: form.department,
      programme: form.programme,
      year: form.year,
      semester: form.semester,
      registrationNumber: form.registrationNumber,
    });

    showToast("Profile updated successfully");
  };

  return (
    <div className="student-profile-page">
      <PageHeader
        title="Student Profile"
        subtitle="Manage your student identity, contact details, and academic information."
      />

      <div className="profile-hero page-card">
        <div className="profile-photo-wrap">
          <div className="profile-photo">
            {photo ? (
              <img src={photo} alt="Student profile" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <label className="photo-upload-btn">
            <FaCamera />
            Upload Photo
            <input type="file" accept="image/*" onChange={handlePhotoUpload} />
          </label>

          {photo && (
            <button
              type="button"
              className="remove-photo-btn"
              onClick={removePhoto}
            >
              Remove
            </button>
          )}
        </div>

        <div className="profile-hero-content">
          <div className="profile-title-row">
            <div>
              <h1>{form.name || "Student Name"}</h1>
              <p>{form.email || "student@udsm.ac.tz"}</p>
            </div>

            <span className="status-badge">
              <FaCheckCircle /> Active Student
            </span>
          </div>

          <div className="hero-badges">
            <span>{form.programme || "Programme not set"}</span>
            <span>{form.year || "Year not set"}</span>
            <span>{form.semester || "Semester not set"}</span>
            <span>{form.department || "Department not set"}</span>
          </div>
        </div>
      </div>

      <div className="profile-main-grid">
        <div className="profile-info-card page-card">
          <h2>Student Overview</h2>

          <div className="overview-list">
            <div>
              <FaUser />
              <span>Full Name</span>
              <strong>{form.name || "Not set"}</strong>
            </div>

            <div>
              <FaIdCard />
              <span>Registration Number</span>
              <strong>{form.registrationNumber || "Not assigned"}</strong>
            </div>

            <div>
              <FaEnvelope />
              <span>University Email</span>
              <strong>{form.email || "Not set"}</strong>
            </div>

            <div>
              <FaPhoneAlt />
              <span>Phone Number</span>
              <strong>{form.phone || "Not set"}</strong>
            </div>
          </div>

          <div className="profile-note">
            <strong>Note:</strong> Name and registration number are treated as
            official university records. Contact administration if they are
            incorrect.
          </div>
        </div>

        <form className="profile-form page-card" onSubmit={saveProfile}>
          <div className="form-section-title">
            <h2>Editable Information</h2>
            <p>
              Update contact and academic information used by the timetable
              system.
            </p>
          </div>

          <div className="form-grid">
            <div className="form-group full">
              <label>
                <FaEnvelope /> University Email *
              </label>
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="name@student.udsm.ac.tz"
              />
            </div>

            <div className="form-group full">
              <label>
                <FaPhoneAlt /> Phone Number
              </label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="e.g. 255712345678"
              />
              <small>Used for SMS alerts when your session is changed.</small>
            </div>

            <div className="form-group">
              <label>
                <FaUniversity /> Department *
              </label>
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
              <label>
                <FaCalendarAlt /> Year *
              </label>
              <select name="year" value={form.year} onChange={handleChange}>
                <option value="">Select year</option>
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>
                <FaCalendarAlt /> Semester *
              </label>
              <select
                name="semester"
                value={form.semester}
                onChange={handleChange}
              >
                <option value="">Select semester</option>
                {semesters.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>
                <FaBookOpen /> Programme *
              </label>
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

          <div className="profile-actions">
            <Button type="submit" icon={<FaSave />}>
              Save Profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}