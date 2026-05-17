import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCalendarDay,
  FaCalendarWeek,
  FaClock,
  FaExchangeAlt,
  FaChalkboardTeacher,
  FaMapMarkerAlt,
  FaFilter,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getLecturerTimetable } from "../../services/timetableService";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import "./LecturerDashboard.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const semesters = ["Semester 1", "Semester 2"];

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

  if (Number.isNaN(hour) || Number.isNaN(minute)) return 99999;

  return hour * 60 + minute;
}

export default function LecturerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const lecturerName = user?.name || "Lecturer";

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [semester, setSemester] = useState("Semester 1");

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getLecturerTimetable(lecturerName, todayDate());
      setSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load lecturer dashboard", "error");
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [lecturerName, showToast]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const filteredSessions = useMemo(() => {
    return sessions.filter(
      (session) =>
        !semester ||
        String(session.semester || "").trim().toLowerCase() ===
          semester.toLowerCase()
    );
  }, [sessions, semester]);

  const today = todayName();

  const todaySessions = useMemo(() => {
    return filteredSessions
      .filter((session) => session.day === today)
      .sort(
        (a, b) => getStartTimeMinutes(a.time) - getStartTimeMinutes(b.time)
      );
  }, [filteredSessions, today]);

  const changedSessions = useMemo(() => {
    return filteredSessions.filter(
      (session) =>
        session.cancelled === true ||
        session.overrideStatus === "CANCELLED" ||
        session.overrideStatus === "RESCHEDULED"
    );
  }, [filteredSessions]);

  const nextClass = todaySessions.find(
    (session) =>
      session.cancelled !== true && session.overrideStatus !== "CANCELLED"
  );

  const sessionsByDay = days.map((day) => ({
    day,
    count: filteredSessions.filter((session) => session.day === day).length,
  }));

  const sessionsByType = ["Lecture", "Lab", "Tutorial", "Practical", "Seminar"].map(
    (type) => ({
      type,
      count: filteredSessions.filter(
        (session) =>
          String(session.sessionType || "").toLowerCase() ===
          type.toLowerCase()
      ).length,
    })
  );

  const maxDayCount = Math.max(...sessionsByDay.map((item) => item.count), 1);
  const maxTypeCount = Math.max(...sessionsByType.map((item) => item.count), 1);

  if (loading) {
    return <LoadingState text="Loading lecturer dashboard..." />;
  }

  return (
    <div className="lecturer-dashboard-page">
      <div className="lecturer-dashboard-top">
        <PageHeader
          title="Lecturer Dashboard"
          subtitle={`Welcome, ${lecturerName}. Teaching summary for ${semester}.`}
        />

        <div className="lecturer-dashboard-filter">
          <FaFilter />
          <select value={semester} onChange={(e) => setSemester(e.target.value)}>
            {semesters.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredSessions.length === 0 ? (
        <EmptyState
          title="No teaching sessions found"
          message={`No sessions assigned for ${semester}.`}
        />
      ) : (
        <>
          <div className="lecturer-stat-grid">
            <div className="lecturer-stat-card">
              <div className="stat-icon">
                <FaCalendarDay />
              </div>
              <div>
                <span>Today’s Classes</span>
                <strong>{todaySessions.length}</strong>
              </div>
            </div>

            <div className="lecturer-stat-card">
              <div className="stat-icon">
                <FaCalendarWeek />
              </div>
              <div>
                <span>{semester} Sessions</span>
                <strong>{filteredSessions.length}</strong>
              </div>
            </div>

            <div className="lecturer-stat-card">
              <div className="stat-icon">
                <FaExchangeAlt />
              </div>
              <div>
                <span>Changed Sessions</span>
                <strong>{changedSessions.length}</strong>
              </div>
            </div>

            <div className="lecturer-stat-card">
              <div className="stat-icon">
                <FaClock />
              </div>
              <div>
                <span>Next Class</span>
                <strong>{nextClass ? nextClass.time : "None"}</strong>
              </div>
            </div>
          </div>

          <div className="lecturer-dashboard-grid">
            <div className="lecturer-dashboard-card">
              <h2>Today’s Classes</h2>

              {todaySessions.length === 0 ? (
                <p className="muted-text">No classes scheduled for today.</p>
              ) : (
                <div className="today-class-list">
                  {todaySessions.map((session) => (
                    <div
                      className={`today-class-item ${
                        session.overrideStatus === "CANCELLED" ||
                        session.cancelled
                          ? "cancelled"
                          : session.overrideStatus === "RESCHEDULED"
                          ? "rescheduled"
                          : ""
                      }`}
                      key={`${session.id}-${session.time}`}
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
                          <FaChalkboardTeacher />{" "}
                          {session.programmes || session.programme}
                        </p>
                      </div>

                      <span>{session.sessionType || "Session"}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lecturer-dashboard-card">
              <h2>Sessions by Day</h2>

              <div className="chart-list">
                {sessionsByDay.map((item) => (
                  <div className="chart-row" key={item.day}>
                    <span>{item.day}</span>

                    <div className="bar-track">
                      <div
                        className="bar-fill"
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

            <div className="lecturer-dashboard-card">
              <h2>Sessions by Type</h2>

              <div className="chart-list">
                {sessionsByType.map((item) => (
                  <div className="chart-row" key={item.type}>
                    <span>{item.type}</span>

                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${(item.count / maxTypeCount) * 100}%`,
                        }}
                      ></div>
                    </div>

                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="lecturer-dashboard-card">
              <h2>Upcoming Class</h2>

              {nextClass ? (
                <div className="upcoming-class-box">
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
                    <strong>Programmes:</strong>{" "}
                    {nextClass.programmes || nextClass.programme}
                  </p>
                </div>
              ) : (
                <p className="muted-text">No upcoming class for today.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}