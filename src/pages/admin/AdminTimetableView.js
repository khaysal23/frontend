import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCalendarAlt,
  FaSearch,
  FaTrashAlt,
  FaSyncAlt,
  FaPrint,
  FaFileCsv,
} from "react-icons/fa";
import {
  getAllTimetableEntries,
  deleteTimetableEntry,
} from "../../services/timetableService";
import { getVenues } from "../../services/venueService";
import { useToast } from "../../context/ToastContext";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import "./AdminTimetableView.css";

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

export default function AdminTimetableView() {
  const { showToast } = useToast();

  const [entries, setEntries] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [programme, setProgramme] = useState("");
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");
  const [lecturer, setLecturer] = useState("");
  const [venue, setVenue] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [timetableData, venueData] = await Promise.all([
        getAllTimetableEntries(),
        getVenues(),
      ]);

      setEntries(Array.isArray(timetableData) ? timetableData : []);
      setVenues(Array.isArray(venueData) ? venueData : []);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load timetable", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const uniqueValues = (key) => {
    return [
      ...new Set(
        entries
          .map((item) => item[key])
          .filter((value) => value && String(value).trim() !== "")
      ),
    ].sort();
  };

  const programmeOptions = useMemo(() => {
    return [
      ...new Set(
        entries.flatMap((entry) =>
          String(entry.programmes || entry.programme || "")
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        )
      ),
    ].sort();
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return entries.filter((entry) => {
      const searchableText = [
        entry.course,
        entry.lecturer,
        entry.venue,
        entry.department,
        entry.programme,
        entry.programmes,
        entry.year,
        entry.semester,
        entry.day,
        entry.time,
        entry.sessionType,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!keyword || searchableText.includes(keyword)) &&
        (!department ||
          String(entry.department || "")
            .toLowerCase()
            .includes(department.toLowerCase())) &&
        (!programme ||
          String(entry.programme || "").toLowerCase() ===
            programme.toLowerCase() ||
          String(entry.programmes || "")
            .toLowerCase()
            .includes(programme.toLowerCase())) &&
        (!year || entry.year === year) &&
        (!semester || entry.semester === semester) &&
        (!lecturer || entry.lecturer === lecturer) &&
        (!venue || entry.venue === venue)
      );
    });
  }, [entries, search, department, programme, year, semester, lecturer, venue]);

  const dayGroups = useMemo(() => {
    const grouped = {};

    days.forEach((day) => {
      grouped[day] = buildDayLanes(
        filteredEntries.filter((entry) => entry.day === day)
      );
    });

    return grouped;
  }, [filteredEntries]);

  const getCardClass = (entry) => {
    if (entry.overrideStatus === "CANCELLED" || entry.cancelled) return "cancelled";
    if (entry.overrideStatus === "RESCHEDULED") return "rescheduled";
    return "normal";
  };

  const clearFilters = () => {
    setSearch("");
    setDepartment("");
    setProgramme("");
    setYear("");
    setSemester("");
    setLecturer("");
    setVenue("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this timetable entry?")) return;

    try {
      await deleteTimetableEntry(id);
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
      showToast("Timetable entry deleted successfully");
    } catch (error) {
      showToast(error.message || "Failed to delete timetable entry", "error");
    }
  };

  const escapeCsv = (value) => {
    if (value === null || value === undefined) return "";
    return `"${String(value).replace(/"/g, '""')}"`;
  };

  const exportCsv = () => {
    const headers = [
      "Course",
      "Session Type",
      "Lecturer",
      "Venue",
      "Day",
      "Time",
      "Department",
      "Programme",
      "Year",
      "Semester",
      "Status",
    ];

    const rows = filteredEntries.map((entry) => [
      entry.course,
      entry.sessionType,
      entry.lecturer,
      entry.venue,
      entry.day,
      entry.time,
      entry.department,
      entry.programmes || entry.programme,
      entry.year,
      entry.semester,
      entry.overrideStatus || "NORMAL",
    ]);

    const csvContent = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "coict_admin_timetable.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-timetable-page">
      <div className="admin-timetable-header no-print">
        <div>
          <h1>
            <FaCalendarAlt /> Admin Timetable View
          </h1>
          <p>College-style timetable with duration-based session cards.</p>
        </div>

        <div className="admin-action-buttons">
          <Button onClick={loadData} icon={<FaSyncAlt />}>
            Refresh
          </Button>

          <Button variant="secondary" onClick={() => window.print()} icon={<FaPrint />}>
            Print / Save PDF
          </Button>

          <Button variant="secondary" onClick={exportCsv} icon={<FaFileCsv />}>
            Export CSV
          </Button>
        </div>
      </div>

      <div className="admin-timetable-filters page-card no-print">
        <div className="search-box">
          <FaSearch />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search course, lecturer, venue, programme..."
          />
        </div>

        <select value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All Departments</option>
          {uniqueValues("department").map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={programme} onChange={(e) => setProgramme(e.target.value)}>
          <option value="">All Programmes</option>
          {programmeOptions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">All Years</option>
          {uniqueValues("year").map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={semester} onChange={(e) => setSemester(e.target.value)}>
          <option value="">All Semesters</option>
          {uniqueValues("semester").map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={lecturer} onChange={(e) => setLecturer(e.target.value)}>
          <option value="">All Lecturers</option>
          {uniqueValues("lecturer").map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select value={venue} onChange={(e) => setVenue(e.target.value)}>
          <option value="">All Venues</option>
          {venues.map((item) => (
            <option key={item.id || item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        <Button variant="secondary" onClick={clearFilters}>
          Clear
        </Button>
      </div>

      {loading ? (
        <LoadingState text="Loading admin timetable..." />
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          title="No timetable found"
          message="No timetable entries match your selected filters."
        />
      ) : (
        <div className="admin-duration-timetable page-card">
          <div className="duration-header">
            <div className="duration-day-head">Day</div>

            {timeColumns.map((time) => (
              <div className="duration-time-head" key={time}>
                {time}
              </div>
            ))}
          </div>

          {days.map((day) => {
            const sessions = dayGroups[day];
            const maxLane = Math.max(1, ...sessions.map((item) => item.lane));

            return (
              <div className="duration-day-row" key={day}>
                <div className="duration-day-name">{day}</div>

                <div
                  className="duration-slots"
                  style={{
                    gridTemplateRows: `repeat(${maxLane}, minmax(72px, auto))`,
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

                  {sessions.map((entry) => (
                    <div
                      key={entry.id}
                      className={`duration-session-card ${getCardClass(entry)}`}
                      style={{
                        gridColumn: getGridColumn(entry.time),
                        gridRow: entry.lane,
                      }}
                    >
                      <div className="duration-card-top">
                        <strong>{entry.course}</strong>

                        <button
                          className="delete-session-btn no-print"
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                        >
                          <FaTrashAlt />
                        </button>
                      </div>

                      <span>{entry.sessionType || "Session"}</span>
                      <p>{entry.lecturer}</p>
                      <p>{entry.venue}</p>
                      <small>{entry.programmes || entry.programme}</small>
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