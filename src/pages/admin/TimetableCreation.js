import { useEffect, useState, useCallback } from "react";
import { FaSave, FaSearch } from "react-icons/fa";
import { createTimetableEntry } from "../../services/timetableService";
import { getCourses } from "../../services/courseService";
import { getLecturers } from "../../services/userService";
import { getAvailableVenues } from "../../services/venueService";
import { useToast } from "../../context/ToastContext";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import LoadingState from "../../components/ui/LoadingState";
import {
  departments,
  getProgrammesForDepartment,
  toCommaString,
} from "../../utils/academicData";
import "./TimetableCreation.css";

export default function TimetableCreation() {
  const { showToast } = useToast();

  const sessionTypes = ["Lecture", "Lab", "Tutorial"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [venues, setVenues] = useState([]);

  const [courseSearch, setCourseSearch] = useState("");
  const [venueSearch, setVenueSearch] = useState("");

  const [selectedCourseMeta, setSelectedCourseMeta] = useState(null);

  const [form, setForm] = useState({
    department: "",
    selectedProgrammes: [],
    year: "",
    semester: "",
    course: "",
    sessionType: "",
    lecturer: "",
    venue: "",
    day: "",
    time: "",
  });

  const availableProgrammes = getProgrammesForDepartment(form.department);

  const filteredCourses = courses.filter((course) => {
    const label = `${course.code} ${course.title} ${course.programmes || ""}`.toLowerCase();
    return label.includes(courseSearch.toLowerCase());
  });

  const filteredVenues = venues.filter((venue) => {
    const label = `${venue.name} ${venue.type} ${venue.status}`.toLowerCase();
    return label.includes(venueSearch.toLowerCase());
  });

  const loadDropdownData = useCallback(async () => {
    try {
      setLoadingData(true);

      const programmeForSearch = form.selectedProgrammes[0] || "";

      const [courseData, lecturerData, venueData] = await Promise.all([
        getCourses(programmeForSearch, form.year, form.semester),
        getLecturers(),
        getAvailableVenues(),
      ]);

      setCourses(Array.isArray(courseData) ? courseData : []);
      setLecturers(Array.isArray(lecturerData) ? lecturerData : []);
      setVenues(Array.isArray(venueData) ? venueData : []);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load timetable form data", "error");
    } finally {
      setLoadingData(false);
    }
  }, [form.selectedProgrammes, form.year, form.semester, showToast]);

  useEffect(() => {
    loadDropdownData();
  }, [loadDropdownData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      setForm((prev) => ({
        ...prev,
        department: value,
        selectedProgrammes: [],
        course: "",
      }));
      setSelectedCourseMeta(null);
      return;
    }

    if (name === "year" || name === "semester") {
      setForm((prev) => ({
        ...prev,
        [name]: value,
        course: "",
      }));
      setSelectedCourseMeta(null);
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleProgramme = (programme) => {
    setForm((prev) => {
      const exists = prev.selectedProgrammes.includes(programme);

      return {
        ...prev,
        selectedProgrammes: exists
          ? prev.selectedProgrammes.filter((item) => item !== programme)
          : [...prev.selectedProgrammes, programme],
        course: "",
      };
    });

    setSelectedCourseMeta(null);
  };

  const selectCourse = (course) => {
    const courseName = `${course.code} - ${course.title}`;
    const sharedProgrammes = course.programmes
      ? course.programmes.split(",").map((item) => item.trim())
      : course.programme
      ? [course.programme]
      : [];

    setSelectedCourseMeta(course);

    setForm((prev) => ({
      ...prev,
      course: courseName,
      selectedProgrammes: sharedProgrammes.length
        ? sharedProgrammes
        : prev.selectedProgrammes,
    }));

    setCourseSearch(courseName);
  };

  const selectVenue = (venue) => {
    setForm((prev) => ({
      ...prev,
      venue: venue.name,
    }));

    setVenueSearch(`${venue.name} - ${venue.type}`);
  };

  const resetForm = () => {
    setForm({
      department: "",
      selectedProgrammes: [],
      year: "",
      semester: "",
      course: "",
      sessionType: "",
      lecturer: "",
      venue: "",
      day: "",
      time: "",
    });

    setCourseSearch("");
    setVenueSearch("");
    setSelectedCourseMeta(null);
  };

  const saveEntry = async (e) => {
    e.preventDefault();

    if (!form.department) {
      showToast("Please select department", "warning");
      return;
    }

    if (form.selectedProgrammes.length === 0) {
      showToast("Please select at least one programme", "warning");
      return;
    }

    const requiredFields = [
      "year",
      "semester",
      "course",
      "sessionType",
      "lecturer",
      "venue",
      "day",
      "time",
    ];

    const missing = requiredFields.find((field) => !form[field]);

    if (missing) {
      showToast(`Please fill ${missing}`, "warning");
      return;
    }

    try {
      setSaving(true);

      await createTimetableEntry({
        department: form.department,
        programme: form.selectedProgrammes[0],
        programmes: toCommaString(form.selectedProgrammes),
        year: form.year,
        semester: form.semester,
        course: form.course,
        sessionType: form.sessionType,
        lecturer: form.lecturer,
        venue: form.venue,
        day: form.day,
        time: form.time,
        cancelled: false,
      });

      showToast("Timetable entry saved successfully for selected programmes");
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to create timetable entry", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="timetable-create-page">
      <PageHeader
        title="Timetable Creation"
        subtitle="Create shared timetable entries using searchable courses and venues."
      />

      {loadingData ? (
        <LoadingState text="Loading form data..." />
      ) : (
        <form className="timetable-form-card page-card" onSubmit={saveEntry}>
          <div className="form-group">
            <label>Department</label>
            <select name="department" value={form.department} onChange={handleChange}>
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department}>{department}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Programmes</label>

            {availableProgrammes.length === 0 ? (
              <p className="form-hint">Select a department first.</p>
            ) : (
              <div className="programme-checklist">
                {availableProgrammes.map((programme) => (
                  <label key={programme}>
                    <input
                      type="checkbox"
                      checked={form.selectedProgrammes.includes(programme)}
                      onChange={() => toggleProgramme(programme)}
                    />
                    {programme}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Year</label>
              <select name="year" value={form.year} onChange={handleChange}>
                <option value="">Select year</option>
                <option>Year 1</option>
                <option>Year 2</option>
                <option>Year 3</option>
                <option>Year 4</option>
              </select>
            </div>

            <div className="form-group">
              <label>Semester</label>
              <select name="semester" value={form.semester} onChange={handleChange}>
                <option value="">Select semester</option>
                <option>Semester 1</option>
                <option>Semester 2</option>
              </select>
            </div>
          </div>

          <div className="form-group searchable-box">
            <label>Course</label>

            <div className="search-input-wrap">
              <FaSearch />
              <input
                value={courseSearch}
                onChange={(e) => {
                  setCourseSearch(e.target.value);
                  setForm((prev) => ({ ...prev, course: "" }));
                  setSelectedCourseMeta(null);
                }}
                placeholder="Search course code or title..."
              />
            </div>

            {courseSearch && !form.course && (
              <div className="search-results">
                {filteredCourses.length === 0 ? (
                  <div className="search-empty">No course found</div>
                ) : (
                  filteredCourses.map((course) => {
                    const sharedCount = course.programmes
                      ? course.programmes.split(",").length
                      : 1;

                    return (
                      <button
                        type="button"
                        key={course.id}
                        onClick={() => selectCourse(course)}
                      >
                        <strong>{course.code} - {course.title}</strong>
                        {sharedCount > 1 && (
                          <span className="shared-badge">
                            🔗 Shared across {sharedCount} programmes
                          </span>
                        )}
                        <small>{course.programmes || course.programme}</small>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {selectedCourseMeta && (
              <div className="course-detection-box">
                <strong>{selectedCourseMeta.code} - {selectedCourseMeta.title}</strong>
                {selectedCourseMeta.programmes &&
                  selectedCourseMeta.programmes.split(",").length > 1 && (
                    <span className="shared-badge">
                      🔗 Shared course detected
                    </span>
                  )}
                <p>{selectedCourseMeta.programmes || selectedCourseMeta.programme}</p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Session Type</label>
            <select name="sessionType" value={form.sessionType} onChange={handleChange}>
              <option value="">Select session type</option>
              {sessionTypes.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Lecturer</label>
            <select name="lecturer" value={form.lecturer} onChange={handleChange}>
              <option value="">Select lecturer</option>
              {lecturers.map((lecturer) => (
                <option key={lecturer.id} value={lecturer.name}>
                  {lecturer.name} — {lecturer.department || "Department not set"}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group searchable-box">
            <label>Venue</label>

            <div className="search-input-wrap">
              <FaSearch />
              <input
                value={venueSearch}
                onChange={(e) => {
                  setVenueSearch(e.target.value);
                  setForm((prev) => ({ ...prev, venue: "" }));
                }}
                placeholder="Search venue name or type..."
              />
            </div>

            {venueSearch && !form.venue && (
              <div className="search-results">
                {filteredVenues.length === 0 ? (
                  <div className="search-empty">No venue found</div>
                ) : (
                  filteredVenues.map((venue) => (
                    <button
                      type="button"
                      key={venue.id}
                      onClick={() => selectVenue(venue)}
                    >
                      <strong>{venue.name}</strong>
                      <span>{venue.type}</span>
                      <small>
                        Capacity: {venue.capacity} • {venue.status}
                      </small>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Day</label>
              <select name="day" value={form.day} onChange={handleChange}>
                <option value="">Select day</option>
                {days.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Time</label>
              <input
                name="time"
                value={form.time}
                onChange={handleChange}
                placeholder="Enter time e.g. 8:00 - 10:00"
              />
            </div>
          </div>

          <div className="selected-programmes-box">
            <strong>Allocated Programmes:</strong>
            <p>{form.selectedProgrammes.length ? form.selectedProgrammes.join(", ") : "None selected"}</p>
          </div>

          <div className="form-actions">
            <Button type="submit" icon={<FaSave />} disabled={saving}>
              {saving ? "Saving..." : "Save Timetable Entry"}
            </Button>

            <Button variant="secondary" onClick={resetForm}>
              Clear
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}