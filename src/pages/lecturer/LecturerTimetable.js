import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaPrint,
  FaSearch,
  FaSyncAlt,
  FaArrowsAlt,
  FaTimesCircle,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getLecturerTimetable } from "../../services/timetableService";
import API_BASE_URL, { getAuthHeaders } from "../../services/api";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import "./LecturerTimetable.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const semesters = ["Semester 1", "Semester 2"];

const timeColumns = [
  "07:00 - 08:00",
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
  "17:00 - 18:00",
];

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

function toMinutes(value) {
  if (!value) return null;

  const cleaned = String(value).trim().replace(/\s+/g, "");
  const [hour, minute] = cleaned.split(":").map(Number);

  if (Number.isNaN(hour) || Number.isNaN(minute)) return null;

  return hour * 60 + minute;
}

function parseRange(time) {
  if (!time || !String(time).includes("-")) return null;

  const [startText, endText] = String(time).split("-");
  const start = toMinutes(startText);
  const end = toMinutes(endText);

  if (start === null || end === null || end <= start) return null;

  return { start, end };
}

function getGridColumn(time) {
  const range = parseRange(time);

  if (!range) return "1 / span 1";

  const startBase = 7 * 60;
  const endBase = 18 * 60;

  const safeStart = Math.max(range.start, startBase);
  const safeEnd = Math.min(range.end, endBase);

  const startColumn = Math.floor((safeStart - startBase) / 60) + 1;
  const endColumn = Math.ceil((safeEnd - startBase) / 60) + 1;

  return `${startColumn} / ${Math.max(endColumn, startColumn + 1)}`;
}

function buildDayLanes(dayEntries) {
  const sorted = [...dayEntries].sort((a, b) => {
    const aStart = parseRange(a.time)?.start || 0;
    const bStart = parseRange(b.time)?.start || 0;
    return aStart - bStart;
  });

  const lanes = [];

  return sorted.map((entry) => {
    const range = parseRange(entry.time);
    let laneIndex = 0;

    while (
      lanes[laneIndex] !== undefined &&
      range &&
      range.start < lanes[laneIndex]
    ) {
      laneIndex++;
    }

    lanes[laneIndex] = range ? range.end : 0;

    return {
      ...entry,
      lane: laneIndex + 1,
    };
  });
}

export default function LecturerTimetable() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const lecturerName = user?.name || "";

  const [date, setDate] = useState(todayDate());
  const [semester, setSemester] = useState(user?.semester || "Semester 1");
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [dayFilter, setDayFilter] = useState("");
  const [sessionType, setSessionType] = useState("");

  const [modal, setModal] = useState(null);
  const [reason, setReason] = useState("");

  const loadTimetable = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getLecturerTimetable(lecturerName, date);
      setSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load lecturer timetable", "error");
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [lecturerName, date, showToast]);

  useEffect(() => {
    if (lecturerName) {
      loadTimetable();
    } else {
      setLoading(false);
    }
  }, [loadTimetable, lecturerName]);

  const filteredSessions = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return sessions.filter((session) => {
      const searchable = [
        session.course,
        session.venue,
        session.day,
        session.time,
        session.sessionType,
        session.programme,
        session.programmes,
        session.semester,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!keyword || searchable.includes(keyword)) &&
        (!semester || session.semester === semester) &&
        (!dayFilter || session.day === dayFilter) &&
        (!sessionType || session.sessionType === sessionType)
      );
    });
  }, [sessions, search, semester, dayFilter, sessionType]);

  const dayGroups = useMemo(() => {
    const grouped = {};

    days.forEach((day) => {
      grouped[day] = buildDayLanes(
        filteredSessions.filter((session) => session.day === day)
      );
    });

    return grouped;
  }, [filteredSessions]);

  const getCardClass = (session) => {
    if (session.overrideStatus === "CANCELLED" || session.cancelled) {
      return "cancelled";
    }

    if (session.overrideStatus === "RESCHEDULED") {
      return "rescheduled";
    }

    return "normal";
  };

  const allowDrop = (event) => {
    event.preventDefault();
  };

  const handleDragStart = (event, session) => {
    if (session.cancelled || session.overrideStatus === "CANCELLED") return;

    event.dataTransfer.setData("sessionId", String(session.id));
  };

  const handleDrop = (event, targetDay, targetTime) => {
    event.preventDefault();

    const sessionId = event.dataTransfer.getData("sessionId");
    const session = sessions.find((item) => String(item.id) === sessionId);

    if (!session) return;

    setReason("");

    setModal({
      type: "reschedule",
      session,
      newDay: targetDay,
      newTime: targetTime,
      newVenue: session.venue,
    });
  };

  const openCancelModal = (session) => {
    setReason("");
    setModal({
      type: "cancel",
      session,
    });
  };

  const closeModal = () => {
    setModal(null);
    setReason("");
  };

  const cancelSessionForDate = async () => {
    if (!modal?.session) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/timetable/${modal.session.id}/cancel?date=${date}&reason=${encodeURIComponent(
          reason || "Cancelled by lecturer"
        )}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to cancel session");
      }

      showToast("Session cancelled for selected date only");
      closeModal();
      loadTimetable();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to cancel session", "error");
    }
  };

  const rescheduleSessionForDate = async () => {
    if (!modal?.session) return;

    try {
      const updatedEntry = {
        ...modal.session,
        day: modal.newDay,
        time: modal.newTime,
        venue: modal.newVenue,
      };

      const response = await fetch(
        `${API_BASE_URL}/timetable/${modal.session.id}/reschedule?date=${date}&reason=${encodeURIComponent(
          reason || "Rescheduled by lecturer"
        )}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(updatedEntry),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to reschedule session");
      }

      showToast("Session rescheduled for selected date only");
      closeModal();
      loadTimetable();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to reschedule session", "error");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setDayFilter("");
    setSessionType("");
  };

  if (loading) {
    return <LoadingState text="Loading lecturer timetable..." />;
  }

  return (
    <div className="lecturer-timetable-page">
      <div className="lecturer-timetable-header no-print">
        <PageHeader
          title="My Teaching Timetable"
          subtitle={`${lecturerName || "Lecturer"} • Date-based cancellation and rescheduling`}
        />

        <div className="lecturer-timetable-actions">
          <Button variant="secondary" onClick={loadTimetable} icon={<FaSyncAlt />}>
            Refresh
          </Button>

          <Button
            variant="secondary"
            onClick={() => window.print()}
            icon={<FaPrint />}
          >
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="lecturer-timetable-filters page-card no-print">
        <div className="search-box">
          <FaSearch />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search course, venue, programme..."
          />
        </div>

        <select value={semester} onChange={(e) => setSemester(e.target.value)}>
          {semesters.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={dayFilter} onChange={(e) => setDayFilter(e.target.value)}>
          <option value="">All Days</option>
          {days.map((day) => (
            <option key={day}>{day}</option>
          ))}
        </select>

        <select
          value={sessionType}
          onChange={(e) => setSessionType(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="Lecture">Lecture</option>
          <option value="Lab">Lab</option>
          <option value="Tutorial">Tutorial</option>
          <option value="Practical">Practical</option>
          <option value="Seminar">Seminar</option>
        </select>

        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

        <Button variant="secondary" onClick={clearFilters}>
          Clear
        </Button>
      </div>

      <div className="lecturer-drag-note no-print">
        <FaArrowsAlt />
        <span>
          Drag a session to another day/time to reschedule it for the selected date only.
        </span>
      </div>

      {!lecturerName ? (
        <EmptyState
          title="Lecturer profile missing"
          message="Your lecturer name is not available. Please login again."
        />
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          title="No timetable found"
          message="No teaching sessions match your selected filters."
        />
      ) : (
        <div className="lecturer-duration-timetable page-card">
          <div className="duration-header">
            <div className="duration-day-head">Day</div>

            {timeColumns.map((time) => (
              <div className="duration-time-head" key={time}>
                {time}
              </div>
            ))}
          </div>

          {days.map((day) => {
            const sessionsForDay = dayGroups[day];
            const maxLane = Math.max(
              1,
              ...sessionsForDay.map((item) => item.lane)
            );

            return (
              <div className="duration-day-row" key={day}>
                <div className="duration-day-name">{day}</div>

                <div
                  className="duration-slots"
                  style={{
                    gridTemplateRows: `repeat(${maxLane}, minmax(100px, auto))`,
                  }}
                >
                  {timeColumns.map((time, index) => (
                    <div
                      className="duration-bg-cell"
                      key={`${day}-${time}`}
                      onDragOver={allowDrop}
                      onDrop={(event) => handleDrop(event, day, time)}
                      style={{
                        gridColumn: index + 1,
                        gridRow: `1 / span ${maxLane}`,
                      }}
                    />
                  ))}

                  {sessionsForDay.map((session) => (
                    <div
                      key={session.id}
                      draggable={
                        !session.cancelled &&
                        session.overrideStatus !== "CANCELLED"
                      }
                      onDragStart={(event) => handleDragStart(event, session)}
                      className={`duration-session-card ${getCardClass(session)}`}
                      style={{
                        gridColumn: getGridColumn(session.time),
                        gridRow: session.lane,
                      }}
                    >
                      <div className="duration-card-top">
                        <strong>{session.course}</strong>
                        <span>{session.sessionType || "Session"}</span>
                      </div>

                      <p>
                        <strong>Time:</strong> {session.time}
                      </p>

                      <p>
                        <strong>Venue:</strong> {session.venue}
                      </p>

                      <p>
                        <strong>Programme:</strong>{" "}
                        {session.programmes || session.programme}
                      </p>

                      {session.overrideStatus === "RESCHEDULED" && (
                        <div className="status-label rescheduled-label">
                          Rescheduled for {date}
                        </div>
                      )}

                      {(session.overrideStatus === "CANCELLED" ||
                        session.cancelled) && (
                        <div className="status-label cancelled-label">
                          Cancelled for {date}
                        </div>
                      )}

                      <div className="session-actions no-print">
                        <button
                          type="button"
                          className="cancel-session-btn"
                          onClick={() => openCancelModal(session)}
                          disabled={
                            session.cancelled ||
                            session.overrideStatus === "CANCELLED"
                          }
                        >
                          <FaTimesCircle /> Cancel for date
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="timetable-modal-backdrop">
          <div className="timetable-modal">
            {modal.type === "cancel" && (
              <>
                <h2>Cancel Session for Selected Date</h2>
                <p>
                  This will cancel <strong>{modal.session.course}</strong> only
                  on <strong>{date}</strong>. The normal semester timetable will
                  remain unchanged.
                </p>
              </>
            )}

            {modal.type === "reschedule" && (
              <>
                <h2>Reschedule Session for Selected Date</h2>
                <p>
                  Move <strong>{modal.session.course}</strong> from{" "}
                  <strong>
                    {modal.session.day}, {modal.session.time}
                  </strong>{" "}
                  to{" "}
                  <strong>
                    {modal.newDay}, {modal.newTime}
                  </strong>{" "}
                  only on <strong>{date}</strong>.
                </p>

                <label>Venue</label>
                <input
                  value={modal.newVenue}
                  onChange={(e) =>
                    setModal((prev) => ({
                      ...prev,
                      newVenue: e.target.value,
                    }))
                  }
                />
              </>
            )}

            <label>Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason..."
            />

            <div className="modal-actions">
              <button type="button" onClick={closeModal}>
                Close
              </button>

              {modal.type === "cancel" && (
                <button
                  type="button"
                  className="danger"
                  onClick={cancelSessionForDate}
                >
                  Confirm Cancel
                </button>
              )}

              {modal.type === "reschedule" && (
                <button type="button" onClick={rescheduleSessionForDate}>
                  Confirm Reschedule
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}