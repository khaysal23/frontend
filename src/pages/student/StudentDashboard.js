import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCalendarDay,
  FaCalendarWeek,
  FaClock,
  FaBookOpen,
  FaMapMarkerAlt,
  FaUserTie,
  FaBell,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getStudentTimetable } from "../../services/timetableService";
import { getNotifications } from "../../services/notificationService";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import "./StudentDashboard.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

function todayName() {
  return new Date().toLocaleDateString("en-US", { weekday: "long" });
}

function getStartTimeMinutes(timeText) {
  if (!timeText) return 99999;

  const start = String(timeText).split("-")[0]?.trim();
  if (!start || !start.includes(":")) return 99999;

  const [hour, minute] = start.split(":").map(Number);
  return hour * 60 + minute;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const profileKey = user?.id
    ? `studentProfile_${user.id}`
    : "studentProfile_guest";

  const savedProfile = JSON.parse(localStorage.getItem(profileKey) || "{}");

  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const studentName = savedProfile.name || user?.name || "Student";
  const programme = savedProfile.programme || user?.programme || "";
  const year = savedProfile.year || user?.year || "";
  const semester = savedProfile.semester || user?.semester || "";
  const department = savedProfile.department || user?.department || "";

  const loadDashboard = useCallback(async () => {
    if (!programme || !year || !semester) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [timetableData, notificationData] = await Promise.all([
        getStudentTimetable(programme, year, semester, todayDate()),
        getNotifications(),
      ]);

      setSessions(Array.isArray(timetableData) ? timetableData : []);
      setNotifications(Array.isArray(notificationData) ? notificationData : []);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load student dashboard", "error");
      setSessions([]);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [programme, year, semester, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const today = todayName();

  const todaySessions = useMemo(() => {
    return sessions
      .filter((session) => session.day === today)
      .sort(
        (a, b) => getStartTimeMinutes(a.time) - getStartTimeMinutes(b.time)
      );
  }, [sessions, today]);

  const nextClass = todaySessions.find(
    (session) =>
      session.cancelled !== true && session.overrideStatus !== "CANCELLED"
  );

  const changedSessions = sessions.filter(
    (session) =>
      session.cancelled === true ||
      session.overrideStatus === "CANCELLED" ||
      session.overrideStatus === "RESCHEDULED"
  );

  const sessionsByDay = days.map((day) => ({
    day,
    count: sessions.filter((session) => session.day === day).length,
  }));

  const maxDayCount = Math.max(...sessionsByDay.map((item) => item.count), 1);

  const latestNotifications = notifications.slice(0, 3);

  if (loading) {
    return <LoadingState text="Loading student dashboard..." />;
  }

  return (
    <div className="student-dashboard-page">
      <PageHeader
        title="Student Dashboard"
        subtitle={`Welcome, ${studentName}. Here is your academic summary for ${
          semester || "your semester"
        }.`}
      />

      {!programme || !year || !semester ? (
        <EmptyState
          title="Profile incomplete"
          message="Please complete your programme, year, and semester in your profile."
        />
      ) : (
        <>
          <div className="student-stat-grid">
            <div className="student-stat-card">
              <div className="student-stat-icon">
                <FaCalendarDay />
              </div>
              <div>
                <span>Today’s Classes</span>
                <strong>{todaySessions.length}</strong>
              </div>
            </div>

            <div className="student-stat-card">
              <div className="student-stat-icon">
                <FaCalendarWeek />
              </div>
              <div>
                <span>Semester Sessions</span>
                <strong>{sessions.length}</strong>
              </div>
            </div>

            <div className="student-stat-card">
              <div className="student-stat-icon">
                <FaClock />
              </div>
              <div>
                <span>Next Class</span>
                <strong>{nextClass ? nextClass.time : "None"}</strong>
              </div>
            </div>

            <div className="student-stat-card">
              <div className="student-stat-icon">
                <FaBookOpen />
              </div>
              <div>
                <span>Changed Sessions</span>
                <strong>{changedSessions.length}</strong>
              </div>
            </div>
          </div>

          <div className="student-dashboard-grid">
            <div className="student-dashboard-card">
              <h2>Today’s Schedule</h2>

              {todaySessions.length === 0 ? (
                <p className="student-muted">No classes scheduled for today.</p>
              ) : (
                <div className="student-today-list">
                  {todaySessions.map((session) => (
                    <div
                      key={`${session.id}-${session.time}`}
                      className={`student-today-item ${
                        session.overrideStatus === "CANCELLED" ||
                        session.cancelled
                          ? "cancelled"
                          : session.overrideStatus === "RESCHEDULED"
                          ? "rescheduled"
                          : ""
                      }`}
                    >
                      <div>
                        <h3>{session.course}</h3>

                        <p>
                          <FaClock /> {session.time}
                        </p>

                        <p>
                          <FaMapMarkerAlt /> {session.venue}
                        </p>

                        <p>
                          <FaUserTie /> {session.lecturer}
                        </p>
                      </div>

                      <span>{session.sessionType || "Session"}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="student-dashboard-card">
              <h2>Upcoming Class</h2>

              {nextClass ? (
                <div className="student-upcoming-box">
                  <h3>{nextClass.course}</h3>
                  <p>
                    <strong>Day:</strong> {nextClass.day}
                  </p>
                  <p>
                    <strong>Time:</strong> {nextClass.time}
                  </p>
                  <p>
                    <strong>Venue:</strong> {nextClass.venue}
                  </p>
                  <p>
                    <strong>Lecturer:</strong> {nextClass.lecturer}
                  </p>
                </div>
              ) : (
                <p className="student-muted">No upcoming class for today.</p>
              )}
            </div>

            <div className="student-dashboard-card">
              <h2>Weekly Activity</h2>

              <div className="student-chart-list">
                {sessionsByDay.map((item) => (
                  <div className="student-chart-row" key={item.day}>
                    <span>{item.day}</span>

                    <div className="student-bar-track">
                      <div
                        className="student-bar-fill"
                        style={{
                          width: `${(item.count / maxDayCount) * 100}%`,
                        }}
                      ></div>
                    </div>

                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="student-dashboard-card">
              <h2>Latest Notifications</h2>

              {latestNotifications.length === 0 ? (
                <p className="student-muted">No notifications available.</p>
              ) : (
                <div className="student-notification-list">
                  {latestNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`student-notification-item ${
                        notification.read ? "read" : ""
                      }`}
                    >
                      <FaBell />
                      <p>{notification.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="student-dashboard-card academic-info-card">
              <h2>Academic Information</h2>

              <p>
                <strong>Department:</strong> {department || "Not set"}
              </p>
              <p>
                <strong>Programme:</strong> {programme || "Not set"}
              </p>
              <p>
                <strong>Year:</strong> {year || "Not set"}
              </p>
              <p>
                <strong>Semester:</strong> {semester || "Not set"}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}