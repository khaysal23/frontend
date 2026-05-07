import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useNotifications } from "../../context/NotificationContext";
import { useTimetable } from "../../context/TimetableContext";
import {
  getStudentTimetable,
  searchTimetable,
} from "../../services/timetableService";
import {
  getMyCourses,
  removeMyCourse,
} from "../../services/myCourseService";
import {
  departments,
  getProgrammesForDepartment,
  normalizeDepartment,
} from "../../utils/academicData";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import "./StudentDashboard.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

function getDayName(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "long",
  });
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { notifications } = useNotifications();
  const { lastTimetableEvent } = useTimetable();

  const defaultDepartment = normalizeDepartment(user?.department);
  const defaultProgrammes = getProgrammesForDepartment(defaultDepartment);

  const [department, setDepartment] = useState(defaultDepartment);
  const [programme, setProgramme] = useState(
    user?.programme || defaultProgrammes[0] || ""
  );
  const [year, setYear] = useState(user?.year || "Year 1");
  const [semester, setSemester] = useState(user?.semester || "Semester 1");
  const [date, setDate] = useState(todayDate());
  const [search, setSearch] = useState("");

  const [sessions, setSessions] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasShownError, setHasShownError] = useState(false);

  const availableProgrammes = getProgrammesForDepartment(department);

  const loadMyCourses = useCallback(async () => {
    try {
      const data = await getMyCourses();
      setMyCourses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const loadTimetable = useCallback(
    async (targetDate = date) => {
      const token = localStorage.getItem("token");

      if (!token) {
        setSessions([]);
        return;
      }

      try {
        setLoading(true);

        const data = search.trim()
          ? await searchTimetable(search.trim())
          : await getStudentTimetable(programme, year, semester, targetDate);

        setSessions(Array.isArray(data) ? data : []);
        setHasShownError(false);
      } catch (error) {
        console.error(error);
        setSessions([]);

        if (!hasShownError) {
          showToast(error.message || "Failed to load timetable", "error");
          setHasShownError(true);
        }
      } finally {
        setLoading(false);
      }
    },
    [programme, year, semester, date, search, showToast, hasShownError]
  );

  useEffect(() => {
    loadTimetable(date);
    loadMyCourses();
  }, [loadTimetable, loadMyCourses, date]);

  useEffect(() => {
    if (!lastTimetableEvent || search.trim()) return;

    const eventDate = lastTimetableEvent.date;
    const eventEntry = lastTimetableEvent.entry;

    if (eventDate && eventDate !== date) return;

    if (lastTimetableEvent.eventType === "DELETED") {
      setSessions((prev) =>
        prev.filter(
          (session) => session.id !== lastTimetableEvent.timetableEntryId
        )
      );
      return;
    }

    if (!eventEntry) return;

    const programmesText = eventEntry.programmes || eventEntry.programme || "";

    const belongsToStudent =
      eventEntry.year === year &&
      eventEntry.semester === semester &&
      programmesText.toLowerCase().includes(programme.toLowerCase());

    if (!belongsToStudent) return;

    setSessions((prev) => {
      const exists = prev.some((session) => session.id === eventEntry.id);

      if (lastTimetableEvent.eventType === "CREATED") {
        return exists ? prev : [...prev, eventEntry];
      }

      if (
        lastTimetableEvent.eventType === "CANCELLED" ||
        lastTimetableEvent.eventType === "RESCHEDULED"
      ) {
        return exists
          ? prev.map((session) =>
              session.id === eventEntry.id ? eventEntry : session
            )
          : [...prev, eventEntry];
      }

      return prev;
    });
  }, [lastTimetableEvent, date, programme, year, semester, search]);

  const handleDepartmentChange = (e) => {
    const selectedDepartment = e.target.value;
    const programmes = getProgrammesForDepartment(selectedDepartment);

    setDepartment(selectedDepartment);
    setProgramme(programmes[0] || "");
  };

  const times = [
    ...new Set(
      sessions
        .map((session) => session.time)
        .filter((time) => time && time.trim() !== "")
    ),
  ].sort();

  const selectedDayName = getDayName(date);

  const todayClasses = sessions.filter(
    (session) => session.day === selectedDayName
  );

  const upcomingNotifications = notifications.slice(0, 5);

  const getSession = (day, time) => {
    return sessions.find(
      (session) => session.day === day && session.time === time
    );
  };

  const getCardClass = (item) => {
    if (item.overrideStatus === "CANCELLED" || item.cancelled) return "cancelled";
    if (item.overrideStatus === "RESCHEDULED") return "rescheduled";
    return "normal";
  };

  const isInMyCourses = (courseName) => {
    return myCourses.some(
      (course) => `${course.code} - ${course.title}` === courseName
    );
  };

  const handleRemoveMyCourse = async (courseName) => {
    const existing = myCourses.find(
      (course) => `${course.code} - ${course.title}` === courseName
    );

    if (!existing) {
      showToast("This course is not saved in My Courses", "info");
      return;
    }

    try {
      await removeMyCourse(existing.id);
      showToast("Course removed from My Courses");
      loadMyCourses();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to remove course", "error");
    }
  };

  const printTimetable = () => {
    window.print();
  };

  return (
    <div className="student-page">
      <PageHeader
        title="Student Dashboard"
        subtitle={`Viewing timetable for ${programme}, ${year}, ${semester}`}
        action={
          <Button variant="secondary" onClick={printTimetable}>
            Print / Save PDF
          </Button>
        }
      />

      <div className="global-search-card page-card">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search timetable by course, lecturer, venue, day, programme..."
        />

        {search && (
          <Button variant="secondary" onClick={() => setSearch("")}>
            Clear Search
          </Button>
        )}
      </div>

      <div className="student-filters page-card">
        <select value={department} onChange={handleDepartmentChange}>
          {departments.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={programme} onChange={(e) => setProgramme(e.target.value)}>
          {availableProgrammes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={year} onChange={(e) => setYear(e.target.value)}>
          <option>Year 1</option>
          <option>Year 2</option>
          <option>Year 3</option>
          <option>Year 4</option>
        </select>

        <select value={semester} onChange={(e) => setSemester(e.target.value)}>
          <option>Semester 1</option>
          <option>Semester 2</option>
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="student-summary-grid">
        <div className="today-panel page-card">
          <h2> Today’s Classes</h2>
          <p className="panel-subtitle">
            {selectedDayName}, {date}
          </p>

          {todayClasses.length === 0 ? (
            <p className="muted-text">No classes for this selected date.</p>
          ) : (
            todayClasses.map((item) => (
              <div
                className={`today-class ${getCardClass(item)}`}
                key={`${item.id}-${item.day}-${item.time}`}
              >
                <strong>{item.course}</strong>
                <span>{item.sessionType || "Session"}</span>
                <p>
                  {item.time} • {item.venue}
                </p>

                {item.overrideStatus === "CANCELLED" && <small>Cancelled</small>}
                {item.overrideStatus === "RESCHEDULED" && (
                  <small>Rescheduled</small>
                )}
              </div>
            ))
          )}
        </div>

        <div className="upcoming-panel page-card">
          <h2> Recent Timetable Updates</h2>
          <p className="panel-subtitle">Latest live notifications</p>

          {upcomingNotifications.length === 0 ? (
            <p className="muted-text">No updates yet.</p>
          ) : (
            upcomingNotifications.map((notification) => (
              <div className="update-item" key={notification.id}>
                <p>{notification.message}</p>
                <span>{notification.time}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="my-courses-panel page-card">
        <h2> My Courses</h2>

        {myCourses.length === 0 ? (
          <p className="muted-text">You have not saved any courses yet.</p>
        ) : (
          <div className="my-course-list">
            {myCourses.map((course) => (
              <span key={course.id}>
                {course.code} - {course.title}
              </span>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <LoadingState text="Loading timetable..." />
      ) : sessions.length === 0 ? (
        <EmptyState
          title="No timetable found"
          message={
            search
              ? `No result found for "${search}".`
              : `${programme}, ${year}, ${semester} has no sessions for ${date}.`
          }
        />
      ) : (
        <>
          <div className="student-table page-card printable-area">
            <div className="student-table-header">
              <div>Time</div>

              {days.map((day) => (
                <div key={day}>{day}</div>
              ))}
            </div>

            {times.map((time) => (
              <div className="student-table-row" key={time}>
                <div className="time-cell">{time}</div>

                {days.map((day) => {
                  const item = getSession(day, time);

                  return (
                    <div className="day-cell" key={`${day}-${time}`}>
                      {item ? (
                        <div className={`class-card ${getCardClass(item)}`}>
                          <strong>{item.course}</strong>

                          <span className="session-type-badge">
                            {item.sessionType || "Session"}
                          </span>

                          <p>{item.venue}</p>
                          <p>{item.lecturer}</p>

                          {item.programmes && (
                            <p className="shared-programmes">
                              Shared: {item.programmes}
                            </p>
                          )}

                          {isInMyCourses(item.course) && (
                            <button
                              className="my-course-btn"
                              type="button"
                              onClick={() => handleRemoveMyCourse(item.course)}
                            >
                              Remove Saved
                            </button>
                          )}

                          {item.overrideStatus === "CANCELLED" && (
                            <span className="status-text">
                              Cancelled for {date}
                            </span>
                          )}

                          {item.overrideStatus === "RESCHEDULED" && (
                            <span className="reschedule-text">
                              Rescheduled for {date}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="empty-mark">—</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mobile-timetable">
            {sessions.map((item) => (
              <div
                className={`mobile-session-card ${getCardClass(item)}`}
                key={`${item.id}-${item.day}-${item.time}`}
              >
                <h3>{item.course}</h3>
                <p><strong>Type:</strong> {item.sessionType || "Session"}</p>
                <p><strong>Day:</strong> {item.day}</p>
                <p><strong>Time:</strong> {item.time}</p>
                <p><strong>Venue:</strong> {item.venue}</p>
                <p><strong>Lecturer:</strong> {item.lecturer}</p>

                {item.programmes && (
                  <p>
                    <strong>Shared Programmes:</strong> {item.programmes}
                  </p>
                )}

                {item.overrideStatus === "CANCELLED" && (
                  <p className="cancel-text">Cancelled for {date}</p>
                )}

                {item.overrideStatus === "RESCHEDULED" && (
                  <p className="reschedule-text">Rescheduled for {date}</p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}