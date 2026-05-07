import { useEffect, useState, useCallback } from "react";
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../../services/courseService";
import { useToast } from "../../context/ToastContext";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import {
  departments,
  getProgrammesForDepartment,
  toCommaString,
} from "../../utils/academicData";
import "./CourseManagement.css";

const emptyForm = {
  code: "",
  title: "",
  department: "",
  selectedProgrammes: [],
  year: "",
  semester: "",
};

export default function CourseManagement() {
  const { showToast } = useToast();

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const availableProgrammes = getProgrammesForDepartment(form.department);

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getCourses("", "", "", search);
      setCourses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load courses", "error");
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      setForm((prev) => ({
        ...prev,
        department: value,
        selectedProgrammes: [],
      }));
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
      };
    });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.selectedProgrammes.length === 0) {
      showToast("Select at least one programme", "warning");
      return;
    }

    const payload = {
      code: form.code,
      title: form.title,
      department: form.department,
      programmes: toCommaString(form.selectedProgrammes),
      programme: form.selectedProgrammes[0],
      year: form.year,
      semester: form.semester,
    };

    try {
      if (editingId) {
        await updateCourse(editingId, payload);
        showToast("Course updated successfully");
      } else {
        await createCourse(payload);
        showToast("Course created successfully");
      }

      resetForm();
      loadCourses();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to save course", "error");
    }
  };

  const handleEdit = (course) => {
    setEditingId(course.id);

    setForm({
      code: course.code || "",
      title: course.title || "",
      department: course.department || "",
      selectedProgrammes: course.programmes
        ? course.programmes.split(",").map((item) => item.trim())
        : course.programme
        ? [course.programme]
        : [],
      year: course.year || "",
      semester: course.semester || "",
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this course?");
    if (!confirmDelete) return;

    try {
      await deleteCourse(id);
      showToast("Course deleted successfully");
      loadCourses();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to delete course", "error");
    }
  };

  return (
    <div className="course-page">
      <PageHeader
        title="Course Management"
        subtitle="Create and manage courses across departments and shared programmes."
      />

      <div className="course-layout">
        <form className="course-form page-card" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Course" : "Add New Course"}</h2>

          <div className="form-group">
            <label>Course Code</label>
            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="e.g. CS201"
            />
          </div>

          <div className="form-group">
            <label>Course Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Data Structures"
            />
          </div>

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
            <label>Programmes Sharing This Course</label>

            {availableProgrammes.length === 0 ? (
              <p className="form-hint">Select department first.</p>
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

          <div className="course-actions">
            <Button type="submit">
              {editingId ? "Update Course" : "Create Course"}
            </Button>

            <Button variant="secondary" onClick={resetForm}>
              Clear
            </Button>
          </div>
        </form>

        <div className="course-list-section page-card">
          <div className="course-list-top">
            <h2>Courses</h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
            />
          </div>

          {loading ? (
            <LoadingState text="Loading courses..." />
          ) : courses.length === 0 ? (
            <EmptyState title="No courses found" />
          ) : (
            <div className="course-table">
              <div className="course-table-header">
                <div>Code</div>
                <div>Title</div>
                <div>Department</div>
                <div>Programmes</div>
                <div>Year</div>
                <div>Semester</div>
                <div>Actions</div>
              </div>

              {courses.map((course) => (
                <div className="course-table-row" key={course.id}>
                  <div>{course.code}</div>
                  <div>{course.title}</div>
                  <div>{course.department}</div>
                  <div>{course.programmes || course.programme}</div>
                  <div>{course.year}</div>
                  <div>{course.semester}</div>
                  <div className="row-actions">
                    <button type="button" onClick={() => handleEdit(course)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(course.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}