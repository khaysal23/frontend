import { useCallback, useEffect, useMemo, useState } from "react";
import { FaPrint, FaSearch, FaSyncAlt } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getStudentTimetable } from "../../services/timetableService";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import "./MyTimetablePage.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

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

const years = ["Year 1", "Year 2", "Year 3", "Year 4"];
const semesters = ["Semester 1", "Semester 2"];

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

function normalizeYear(value) {
  if (!value) return "";

  const text = String(value).trim();

  if (/^year\s*[1-4]$/i.test(text)) {
    return text.replace(/year/i, "Year").replace(/\s+/, " ");
  }

  if (/^[1-4]$/.test(text)) {
    return `Year ${text}`;
  }

  return text;
}

function normalizeSemester(value) {
  if (!value) return "";

  const text = String(value).trim();

  if (/^semester\s*[12]$/i.test(text)) {
    return text.replace(/semester/i, "Semester").replace(/\s+/, " ");
  }

  if (/^[12]$/.test(text)) {
    return `Semester ${text}`;
  }

  return text;
}

function todayDateSafe() {
  return todayDate();
}

function toMinutes(value) {
  if (!value) return null;

  const cleaned = String(value)
    .trim()
    .replace(/\s+/g, "")
    .replace(/AM/gi, "")
    .replace(/PM/gi, "");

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

export default function MyTimetablePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const profileKey = user?.id
    ? `studentProfile_${user.id}`
    : "studentProfile_guest";

  const savedProfile = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(profileKey) || "{}");
    } catch {
      return {};
    }
  }, [profileKey]);

  const officialProgramme = savedProfile.programme || user?.programme || "";
  const officialYear = normalizeYear(savedProfile.year || user?.year || "");
  const officialSemester = normalizeSemester(
    savedProfile.semester || user?.semester || ""
  );

  const [programme] = useState(officialProgramme);
  const [year, setYear] = useState(officialYear);
  const [semester, setSemester] = useState(officialSemester);
  const [date, setDate] = useState(todayDateSafe());

  const [search, setSearch] = useState("");
  const [sessionType, setSessionType] = useState("");
  const [dayFilter, setDayFilter] = useState("");

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setYear(officialYear);
    setSemester(officialSemester);
  }, [officialYear, officialSemester]);

  const loadTimetable = useCallback(async () => {
    if (!programme || !year || !semester) {
      setSessions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getStudentTimetable(programme, year, semester, date);
      setSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load timetable", "error");
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [programme, year, semester, date, showToast]);

  useEffect(() => {
    loadTimetable();
  }, [loadTimetable]);

  const filteredSessions = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return sessions.filter((session) => {
      const searchable = [
        session.course,
        session.lecturer,
        session.venue,
        session.day,
        session.time,
        session.sessionType,
        session.programme,
        session.programmes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!keyword || searchable.includes(keyword)) &&
        (!sessionType || session.sessionType === sessionType) &&
        (!dayFilter || session.day === dayFilter)
      );
    });
  }, [sessions, search, sessionType, dayFilter]);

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

  const clearFilters = () => {
    setSearch("");
    setSessionType("");
    setDayFilter("");
    setYear(officialYear);
    setSemester(officialSemester);
  };

  if (loading) {
    return <LoadingState text="Loading semester timetable..." />;
  }

  return (
    <div className="student-timetable-page">
      <div className="student-timetable-header no-print">
        <PageHeader
          title="My Semester Timetable"
          subtitle={`${programme || "Programme not set"} • ${
            officialYear || "Year not set"
          } • ${officialSemester || "Semester not set"}`}
        />

        <div className="student-timetable-actions">
          <Button
            variant="secondary"
            onClick={loadTimetable}
            icon={<FaSyncAlt />}
          >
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

      <div className="student-timetable-filters page-card no-print">
        <div className="search-box">
          <FaSearch />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search course, lecturer, venue..."
          />
        </div>

        <select value={year} onChange={(e) => setYear(e.target.value)}>
          {years.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={semester} onChange={(e) => setSemester(e.target.value)}>
          {semesters.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={dayFilter} onChange={(e) => setDayFilter(e.target.value)}>
          <option value="">All Days</option>
          {days.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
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

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <Button variant="secondary" onClick={clearFilters}>
          Clear
        </Button>
      </div>

      <div className="print-title">
        <h1>{programme} Timetable</h1>
        <p>
          {year} • {semester}
        </p>
      </div>

      {!programme || !year || !semester ? (
        <EmptyState
          title="Profile incomplete"
          message="Please complete your programme, year, and semester in your profile."
        />
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          title="No timetable found"
          message={`No timetable found for ${programme}, ${year}, ${semester}.`}
        />
      ) : (
        <div className="student-duration-timetable page-card">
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
                    gridTemplateRows: `repeat(${maxLane}, minmax(82px, auto))`,
                  }}
                >
                  {timeColumns.map((time, index) => (
                    <div
                      className="duration-bg-cell"
                      key={`${day}-${time}`}
                      style={{
                        gridColumn: index + 1,
                        gridRow: `1 / span ${maxLane}`,
                      }}
                    />
                  ))}

                  {sessionsForDay.map((session) => (
                    <div
                      key={session.id}
                      className={`duration-session-card ${getCardClass(
                        session
                      )}`}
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
                        <strong>Lecturer:</strong> {session.lecturer}
                      </p>

                      <p>
                        <strong>Venue:</strong> {session.venue}
                      </p>

                      {(session.overrideStatus === "CANCELLED" ||
                        session.cancelled) && (
                        <div className="status-label cancelled-label">
                          Cancelled for {date}
                        </div>
                      )}

                      {session.overrideStatus === "RESCHEDULED" && (
                        <div className="status-label rescheduled-label">
                          Rescheduled for {date}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}