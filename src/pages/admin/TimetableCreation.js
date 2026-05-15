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

const initialForm = {
  selectedDepartments: [],
  selectedProgrammes: [],
  year: "",
  semester: "",
  course: "",
  sessionType: "",
  lecturer: "",
  venue: "",
  day: "",
  startTime: "",
  endTime: "",
};

export default function TimetableCreation() {
  const { showToast } = useToast();

  const sessionTypes = ["Lecture", "Lab", "Tutorial"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const timeOptions = [
    { value: "07:00", label: "07:00 AM" },
    { value: "08:00", label: "08:00 AM" },
    { value: "09:00", label: "09:00 AM" },
    { value: "10:00", label: "10:00 AM" },
    { value: "11:00", label: "11:00 AM" },
    { value: "12:00", label: "12:00 PM" },
    { value: "13:00", label: "01:00 PM" },
    { value: "14:00", label: "02:00 PM" },
    { value: "15:00", label: "03:00 PM" },
    { value: "16:00", label: "04:00 PM" },
    { value: "17:00", label: "05:00 PM" },
    { value: "18:00", label: "06:00 PM" },
  ];

  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [venues, setVenues] = useState([]);

  const [courseSearch, setCourseSearch] = useState("");
  const [venueSearch, setVenueSearch] = useState("");
  const [selectedCourseMeta, setSelectedCourseMeta] = useState(null);

  const [form, setForm] = useState(initialForm);

  const availableProgrammes = [
    ...new Set(
      (form.selectedDepartments || []).flatMap((department) =>
        getProgrammesForDepartment(department)
      )
    ),
  ];

  const filteredCourses = courses.filter((course) => {
    const label = `${course?.code || ""} ${course?.title || ""} ${
      course?.programme || ""
    } ${course?.programmes || ""}`.toLowerCase();

    return label.includes(courseSearch.toLowerCase());
  });

  const filteredVenues = venues.filter((venue) => {
    const label = `${venue?.name || ""} ${venue?.type || ""} ${
      venue?.status || ""
    }`.toLowerCase();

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

    if (name === "year" || name === "semester") {
      setForm((prev) => ({
        ...prev,
        [name]: value,
        course: "",
      }));

      setSelectedCourseMeta(null);
      setCourseSearch("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const toggleDepartment = (department) => {
    setForm((prev) => {
      const currentDepartments = prev.selectedDepartments || [];
      const exists = currentDepartments.includes(department);

      const updatedDepartments = exists
        ? currentDepartments.filter((item) => item !== department)
        : [...currentDepartments, department];

      const allowedProgrammes = [
        ...new Set(
          updatedDepartments.flatMap((item) =>
            getProgrammesForDepartment(item)
          )
        ),
      ];

      return {
        ...prev,
        selectedDepartments: updatedDepartments,
        selectedProgrammes: prev.selectedProgrammes.filter((programme) =>
          allowedProgrammes.includes(programme)
        ),
        course: "",
      };
    });

    setSelectedCourseMeta(null);
    setCourseSearch("");
  };

  const toggleProgramme = (programme) => {
    setForm((prev) => {
      const currentProgrammes = prev.selectedProgrammes || [];
      const exists = currentProgrammes.includes(programme);

      return {
        ...prev,
        selectedProgrammes: exists
          ? currentProgrammes.filter((item) => item !== programme)
          : [...currentProgrammes, programme],
        course: "",
      };
    });

    setSelectedCourseMeta(null);
    setCourseSearch("");
  };

  const selectCourse = (course) => {
    const courseName = `${course.code || ""} - ${course.title || ""}`;

    const sharedProgrammes = course.programmes
      ? course.programmes.split(",").map((item) => item.trim())
      : course.programme
      ? [course.programme]
      : [];

    setSelectedCourseMeta(course);

    setForm((prev) => ({
      ...prev,
      course: courseName,
      selectedProgrammes:
        sharedProgrammes.length > 0
          ? sharedProgrammes
          : prev.selectedProgrammes,
    }));

    setCourseSearch(courseName);
  };

  const selectVenue = (venue) => {
    setForm((prev) => ({
      ...prev,
      venue: venue.name || "",
    }));

    setVenueSearch(`${venue.name || ""} - ${venue.type || ""}`);
  };

  const resetForm = () => {
    setForm(initialForm);
    setCourseSearch("");
    setVenueSearch("");
    setSelectedCourseMeta(null);
  };

  const saveEntry = async (e) => {
    e.preventDefault();

    if (!form.selectedDepartments || form.selectedDepartments.length === 0) {
      showToast("Please select at least one department", "warning");
      return;
    }

    if (!form.selectedProgrammes || form.selectedProgrammes.length === 0) {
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
      "startTime",
      "endTime",
    ];

    const missing = requiredFields.find((field) => !form[field]);

    if (missing) {
      showToast(`Please fill ${missing}`, "warning");
      return;
    }

    if (form.endTime <= form.startTime) {
      showToast("End time must be greater than start time", "warning");
      return;
    }

    try {
      setSaving(true);

      const time = `${form.startTime} - ${form.endTime}`;

      await createTimetableEntry({
        department: toCommaString(form.selectedDepartments),
        programme: form.selectedProgrammes[0],
        programmes: toCommaString(form.selectedProgrammes),
        year: form.year,
        semester: form.semester,
        course: form.course,
        sessionType: form.sessionType,
        lecturer: form.lecturer,
        venue: form.venue,
        day: form.day,
        startTime: form.startTime,
        endTime: form.endTime,
        time,
        cancelled: false,
      });

      showToast("Timetable entry saved successfully", "success");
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
        subtitle="Create timetable entries with shared programmes and accurate time slots."
      />

      {loadingData ? (
        <LoadingState text="Loading form data..." />
      ) : (
        <form className="timetable-form-card page-card" onSubmit={saveEntry}>
          <div className="form-group">
            <label>Departments</label>

            <div className="programme-checklist">
              {departments.map((department) => (
                <label key={department}>
                  <input
                    type="checkbox"
                    checked={(form.selectedDepartments || []).includes(
                      department
                    )}
                    onChange={() => toggleDepartment(department)}
                  />
                  {department}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Programmes / Shared Programmes</label>

            {availableProgrammes.length === 0 ? (
              <p className="form-hint">Select a department first.</p>
            ) : (
              <div className="programme-checklist">
                {availableProgrammes.map((programme) => (
                  <label key={programme}>
                    <input
                      type="checkbox"
                      checked={(form.selectedProgrammes || []).includes(
                        programme
                      )}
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
                <option value="Year 1">Year 1</option>
                <option value="Year 2">Year 2</option>
                <option value="Year 3">Year 3</option>
                <option value="Year 4">Year 4</option>
              </select>
            </div>

            <div className="form-group">
              <label>Semester</label>
              <select
                name="semester"
                value={form.semester}
                onChange={handleChange}
              >
                <option value="">Select semester</option>
                <option value="Semester 1">Semester 1</option>
                <option value="Semester 2">Semester 2</option>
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
                        key={course.id || `${course.code}-${course.title}`}
                        onClick={() => selectCourse(course)}
                      >
                        <strong>
                          {course.code} - {course.title}
                        </strong>

                        {sharedCount > 1 && (
                          <span className="shared-badge">
                            Shared across {sharedCount} programmes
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
                <strong>
                  {selectedCourseMeta.code} - {selectedCourseMeta.title}
                </strong>

                {selectedCourseMeta.programmes &&
                  selectedCourseMeta.programmes.split(",").length > 1 && (
                    <span className="shared-badge">
                      Shared course detected
                    </span>
                  )}

                <p>
                  {selectedCourseMeta.programmes ||
                    selectedCourseMeta.programme}
                </p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Session Type</label>
            <select
              name="sessionType"
              value={form.sessionType}
              onChange={handleChange}
            >
              <option value="">Select session type</option>
              {sessionTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Lecturer</label>
            <select
              name="lecturer"
              value={form.lecturer}
              onChange={handleChange}
            >
              <option value="">Select lecturer</option>
              {lecturers.map((lecturer) => (
                <option
                  key={lecturer.id || lecturer.email || lecturer.name}
                  value={lecturer.name}
                >
                  {lecturer.name} —{" "}
                  {lecturer.department || "Department not set"}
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
                      key={venue.id || venue.name}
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
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Start Time</label>
              <select
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
              >
                <option value="">Select start time</option>
                {timeOptions.map((time) => (
                  <option key={time.value} value={time.value}>
                    {time.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>End Time</label>
              <select
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
              >
                <option value="">Select end time</option>
                {timeOptions.map((time) => (
                  <option key={time.value} value={time.value}>
                    {time.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="selected-programmes-box">
            <strong>Allocated Departments:</strong>
            <p>
              {form.selectedDepartments.length
                ? form.selectedDepartments.join(", ")
                : "None selected"}
            </p>

            <strong>Allocated Programmes:</strong>
            <p>
              {form.selectedProgrammes.length
                ? form.selectedProgrammes.join(", ")
                : "None selected"}
            </p>
          </div>

          <div className="form-actions">
            <Button type="submit" icon={<FaSave />} disabled={saving}>
              {saving ? "Saving..." : "Save Timetable Entry"}
            </Button>

            <Button type="button" variant="secondary" onClick={resetForm}>
              Clear
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}