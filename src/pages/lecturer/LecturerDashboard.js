import { useEffect, useState, useCallback } from "react";
import { FaTimes } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useTimetable } from "../../context/TimetableContext";
import {
  getLecturerTimetable,
  cancelTimetableEntry,
  rescheduleTimetableEntry,
} from "../../services/timetableService";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import "./LecturerDashboard.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

export default function LecturerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { lastTimetableEvent } = useTimetable();

  const lecturerName = user?.name || "Lecturer";

  const [date, setDate] = useState(todayDate());
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  const [affectedDate, setAffectedDate] = useState(todayDate());
  const [reason, setReason] = useState("");

  const [newDay, setNewDay] = useState("Monday");
  const [newTime, setNewTime] = useState("");
  const [newVenue, setNewVenue] = useState("");

  const loadTimetable = useCallback(
    async (targetDate = date) => {
      try {
        setLoading(true);
        const data = await getLecturerTimetable(lecturerName, targetDate);
        setSessions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        showToast(error.message || "Failed to load lecturer timetable", "error");
        setSessions([]);
      } finally {
        setLoading(false);
      }
    },
    [lecturerName, date, showToast]
  );

  useEffect(() => {
    loadTimetable(date);
  }, [loadTimetable, date]);

  useEffect(() => {
    if (!lastTimetableEvent) return;

    const eventDate = lastTimetableEvent.date;
    const eventEntry = lastTimetableEvent.entry;

    if (eventDate && eventDate !== date) return;
    if (!eventEntry) return;
    if (eventEntry.lecturer !== lecturerName) return;

    setSessions((prev) => {
      const exists = prev.some((session) => session.id === eventEntry.id);

      if (lastTimetableEvent.eventType === "DELETED") {
        return prev.filter(
          (session) => session.id !== lastTimetableEvent.timetableEntryId
        );
      }

      if (exists) {
        return prev.map((session) =>
          session.id === eventEntry.id ? eventEntry : session
        );
      }

      return [...prev, eventEntry];
    });
  }, [lastTimetableEvent, date, lecturerName]);

  const getCardClass = (session) => {
    if (session.overrideStatus === "CANCELLED" || session.cancelled === true) {
      return "cancelled";
    }

    if (session.overrideStatus === "RESCHEDULED") {
      return "rescheduled";
    }

    return "normal";
  };

  const times = [
    ...new Set(
      sessions
        .map((session) => session.time)
        .filter((time) => time && time.trim() !== "")
    ),
  ].sort();

  const getSession = (day, time) => {
    return sessions.find(
      (session) => session.day === day && session.time === time
    );
  };

  const openCancel = (session) => {
    setSelectedSession(session);
    setAffectedDate(date);
    setReason("");
    setCancelModalOpen(true);
  };

  const openReschedule = (session) => {
    setSelectedSession(session);
    setAffectedDate(date);
    setReason("");
    setNewDay(session.day || "Monday");
    setNewTime(session.time || "");
    setNewVenue(session.venue || "");
    setRescheduleModalOpen(true);
  };

  const closeModals = () => {
    setCancelModalOpen(false);
    setRescheduleModalOpen(false);
    setSelectedSession(null);
    setAffectedDate(date);
    setReason("");
    setNewDay("Monday");
    setNewTime("");
    setNewVenue("");
  };

  const confirmCancel = async () => {
    if (!selectedSession || !affectedDate) {
      showToast("Please choose the affected date", "warning");
      return;
    }

    try {
      await cancelTimetableEntry(selectedSession.id, affectedDate, reason);

      setDate(affectedDate);
      await loadTimetable(affectedDate);

      showToast("Session cancelled for selected date only");
      closeModals();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to cancel session", "error");
    }
  };

  const confirmReschedule = async () => {
    if (!selectedSession || !affectedDate || !newDay || !newTime || !newVenue) {
      showToast("Please complete all reschedule fields", "warning");
      return;
    }

    try {
      await rescheduleTimetableEntry(
        selectedSession.id,
        affectedDate,
        {
          ...selectedSession,
          lecturer: lecturerName,
          day: newDay,
          time: newTime.trim(),
          venue: newVenue.trim(),
        },
        reason
      );

      setDate(affectedDate);
      await loadTimetable(affectedDate);

      showToast("Session rescheduled for selected date only");
      closeModals();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to reschedule session", "error");
    }
  };

  return (
    <div className="lecturer-page">
      <PageHeader
        title="Lecturer Dashboard"
        subtitle={`Welcome, ${lecturerName}. Viewing timetable for ${date}.`}
      />

      <div className="lecturer-date-filter page-card">
        <label>View timetable for date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState text="Loading lecturer timetable..." />
      ) : sessions.length === 0 ? (
        <EmptyState
          title="No timetable sessions"
          message={`No sessions found for ${lecturerName} on ${date}.`}
        />
      ) : (
        <>
          <div className="lecturer-table page-card">
            <div className="lecturer-table-header">
              <div>Time</div>
              {days.map((day) => (
                <div key={day}>{day}</div>
              ))}
            </div>

            {times.map((time) => (
              <div className="lecturer-table-row" key={time}>
                <div className="time-cell">{time}</div>

                {days.map((day) => {
                  const session = getSession(day, time);

                  return (
                    <div className="lecturer-cell" key={`${day}-${time}`}>
                      {session ? (
                        <div className={`lecturer-card ${getCardClass(session)}`}>
                          <strong>{session.course}</strong>

                          <span className="session-type-badge">
                            {session.sessionType || "Session"}
                          </span>

                          <p>{session.venue}</p>
                          <p>
                            {session.programme} {session.year} {session.semester}
                          </p>

                          {session.overrideStatus === "CANCELLED" ||
                          session.cancelled === true ? (
                            <span className="cancelled-label">
                              Cancelled for {date}
                            </span>
                          ) : null}

                          {session.overrideStatus === "RESCHEDULED" && (
                            <span className="rescheduled-label">
                              Rescheduled for {date}
                            </span>
                          )}

                          {session.overrideStatus !== "CANCELLED" &&
                            session.cancelled !== true && (
                              <div className="session-actions">
                                <button
                                  type="button"
                                  onClick={() => openCancel(session)}
                                >
                                  Cancel
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openReschedule(session)}
                                >
                                  Reschedule
                                </button>
                              </div>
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
            {sessions.map((session) => (
              <div
                className={`mobile-session-card ${getCardClass(session)}`}
                key={`${session.id}-${session.day}-${session.time}`}
              >
                <h3>{session.course}</h3>
                <p>
                  <strong>Type:</strong> {session.sessionType || "Session"}
                </p>
                <p>
                  <strong>Programme:</strong> {session.programme}
                </p>
                <p>
                  <strong>Year:</strong> {session.year}
                </p>
                <p>
                  <strong>Semester:</strong> {session.semester}
                </p>
                <p>
                  <strong>Day:</strong> {session.day}
                </p>
                <p>
                  <strong>Time:</strong> {session.time}
                </p>
                <p>
                  <strong>Venue:</strong> {session.venue}
                </p>

                {session.overrideStatus === "CANCELLED" ||
                session.cancelled === true ? (
                  <p className="cancelled-label">Cancelled for {date}</p>
                ) : null}

                {session.overrideStatus === "RESCHEDULED" && (
                  <p className="rescheduled-label">Rescheduled for {date}</p>
                )}

                {session.overrideStatus !== "CANCELLED" &&
                  session.cancelled !== true && (
                    <div className="session-actions">
                      <button type="button" onClick={() => openCancel(session)}>
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => openReschedule(session)}
                      >
                        Reschedule
                      </button>
                    </div>
                  )}
              </div>
            ))}
          </div>
        </>
      )}

      {cancelModalOpen && selectedSession && (
        <div className="modal-backdrop">
          <div className="reschedule-modal">
            <div className="modal-header">
              <h2>Cancel Session</h2>
              <button type="button" onClick={closeModals}>
                <FaTimes />
              </button>
            </div>

            <p className="moving-text">
              Cancelling <strong>{selectedSession.course}</strong> for one date.
            </p>

            <label>Affected Date</label>
            <input
              type="date"
              value={affectedDate}
              onChange={(e) => setAffectedDate(e.target.value)}
            />

            <label>Reason optional</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Lecturer unavailable"
            />

            <div className="modal-actions">
              <Button variant="secondary" onClick={closeModals}>
                Close
              </Button>

              <Button variant="danger" onClick={confirmCancel}>
                Confirm Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {rescheduleModalOpen && selectedSession && (
        <div className="modal-backdrop">
          <div className="reschedule-modal">
            <div className="modal-header">
              <h2>Reschedule Session</h2>
              <button type="button" onClick={closeModals}>
                <FaTimes />
              </button>
            </div>

            <p className="moving-text">
              Rescheduling <strong>{selectedSession.course}</strong> for one date.
            </p>

            <label>Affected Date</label>
            <input
              type="date"
              value={affectedDate}
              onChange={(e) => setAffectedDate(e.target.value)}
            />

            <label>New Day</label>
            <select value={newDay} onChange={(e) => setNewDay(e.target.value)}>
              {days.map((day) => (
                <option key={day}>{day}</option>
              ))}
            </select>

            <label>New Time</label>
            <input
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              placeholder="Enter time e.g. 8:00 - 10:00"
            />

            <label>New Venue</label>
            <input
              value={newVenue}
              onChange={(e) => setNewVenue(e.target.value)}
              placeholder="Enter venue e.g. Room 101"
            />

            <label>Reason optional</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Venue unavailable"
            />

            <div className="modal-actions">
              <Button variant="secondary" onClick={closeModals}>
                Cancel
              </Button>

              <Button onClick={confirmReschedule}>Confirm Reschedule</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}