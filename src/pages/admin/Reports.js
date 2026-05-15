import { useEffect, useMemo, useState } from "react";
import {
  FaPrint,
  FaFileCsv,
  FaUniversity,
  FaCalendarAlt,
  FaDoorOpen,
  FaUsers,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { getReports } from "../../services/reportService";
import "./Reports.css";

const daysOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function getPercent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export default function Reports() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const result = await getReports();
      setData(result);
    } catch (error) {
      alert("Failed to load reports");
      console.error(error);
    }
  };

  const analytics = useMemo(() => {
    if (!data) return null;

    const totalSessions = data.totalSessions || 0;

    const busiestDay =
      data.sessionsPerDay?.reduce(
        (max, item) => (item.count > max.count ? item : max),
        { day: "None", count: 0 }
      ) || { day: "None", count: 0 };

    const mostUsedVenue =
      data.venueUsage?.reduce(
        (max, item) => (item.sessions > max.sessions ? item : max),
        { venue: "None", sessions: 0, percent: 0 }
      ) || { venue: "None", sessions: 0, percent: 0 };

    const activeConflicts =
      data.conflicts?.filter(
        (item) => String(item.status).toLowerCase() !== "resolved"
      ).length || 0;

    const usersByRole = data.usersByRole || [];
    const venueUsage = data.venueUsage || [];
    const sessionsPerDay = [...(data.sessionsPerDay || [])].sort(
      (a, b) => daysOrder.indexOf(a.day) - daysOrder.indexOf(b.day)
    );

    return {
      totalSessions,
      busiestDay,
      mostUsedVenue,
      activeConflicts,
      usersByRole,
      venueUsage,
      sessionsPerDay,
    };
  }, [data]);

  const handlePrint = () => {
    window.print();
  };

  const downloadCSV = () => {
    if (!data || !analytics) return;

    let headers = [];
    let rows = [];

    if (tab === "overview") {
      headers = ["Metric", "Value"];
      rows = [
        ["Total Users", data.totalUsers],
        ["Total Courses", data.totalCourses],
        ["Total Venues", data.totalVenues],
        ["Total Sessions", data.totalSessions],
        ["Busiest Day", analytics.busiestDay.day],
        ["Most Used Venue", analytics.mostUsedVenue.venue],
        ["Active Conflicts", analytics.activeConflicts],
      ];
    }

    if (tab === "users") {
      headers = ["Role", "Count"];
      rows = data.usersByRole.map((u) => [u.role, u.count]);
    }

    if (tab === "venue") {
      headers = ["Venue", "Sessions", "Usage Percent"];
      rows = data.venueUsage.map((v) => [v.venue, v.sessions, `${v.percent}%`]);
    }

    if (tab === "sessions") {
      headers = ["Day", "Sessions"];
      rows = data.sessionsPerDay.map((s) => [s.day, s.count]);
    }

    if (tab === "conflicts") {
      headers = ["Title", "Issue", "Details", "Status"];
      rows = data.conflicts.map((c) => [
        c.title,
        c.issue,
        c.details,
        c.status,
      ]);
    }

    if (tab === "events") {
      headers = ["Title", "Venue", "Day", "Time"];
      rows = data.specialEvents.map((e) => [e.title, e.venue, e.day, e.time]);
    }

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell ?? ""}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${tab}_university_report.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  if (!data || !analytics) {
    return <p>Loading reports...</p>;
  }

  return (
    <div className="reports-page">
      <div className="reports-header no-print">
        <div>
          <h1>University Reports & Analytics</h1>
          <p>
            Management-level analytics for timetable planning, venue usage,
            conflicts, users, and institutional decisions.
          </p>
        </div>

        <div className="report-actions">
          <button className="print-btn" onClick={handlePrint}>
            <FaPrint /> Print / Save PDF
          </button>

          <button className="csv-btn" onClick={downloadCSV}>
            <FaFileCsv /> Export CSV
          </button>
        </div>
      </div>

      <div className="print-title">
        <h1>COICT Timetable Management Report</h1>
        <p>Generated from COICT Timetable Management System</p>
      </div>

      <div className="reports-stats">
        <div className="report-stat-card">
          <FaUsers />
          <div>
            <h2>{data.totalUsers}</h2>
            <p>Total Users</p>
          </div>
        </div>

        <div className="report-stat-card">
          <FaUniversity />
          <div>
            <h2>{data.totalCourses}</h2>
            <p>Total Courses</p>
          </div>
        </div>

        <div className="report-stat-card">
          <FaDoorOpen />
          <div>
            <h2>{data.totalVenues}</h2>
            <p>Total Venues</p>
          </div>
        </div>

        <div className="report-stat-card">
          <FaCalendarAlt />
          <div>
            <h2>{data.totalSessions}</h2>
            <p>Total Sessions</p>
          </div>
        </div>
      </div>

      <div className="insight-grid">
        <div className="insight-card">
          <span>Busiest Day</span>
          <strong>{analytics.busiestDay.day}</strong>
          <p>{analytics.busiestDay.count} scheduled sessions</p>
        </div>

        <div className="insight-card">
          <span>Most Used Venue</span>
          <strong>{analytics.mostUsedVenue.venue}</strong>
          <p>{analytics.mostUsedVenue.sessions} sessions assigned</p>
        </div>

        <div className="insight-card warning">
          <span>Active Conflict Risks</span>
          <strong>{analytics.activeConflicts}</strong>
          <p>Require administrative attention</p>
        </div>

        <div className="insight-card">
          <span>Venue Utilization</span>
          <strong>{getPercent(analytics.mostUsedVenue.sessions, analytics.totalSessions)}%</strong>
          <p>Highest venue workload share</p>
        </div>
      </div>

      <div className="report-tabs no-print">
        <button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}>
          Overview
        </button>
        <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>
          Users
        </button>
        <button className={tab === "venue" ? "active" : ""} onClick={() => setTab("venue")}>
          Venue Usage
        </button>
        <button className={tab === "sessions" ? "active" : ""} onClick={() => setTab("sessions")}>
          Daily Distribution
        </button>
        <button className={tab === "conflicts" ? "active" : ""} onClick={() => setTab("conflicts")}>
          Conflicts
        </button>
        <button className={tab === "events" ? "active" : ""} onClick={() => setTab("events")}>
          Special Events
        </button>
      </div>

      <div className="report-panel">
        {tab === "overview" && (
          <>
            <h2>Institutional Overview</h2>

            <div className="overview-charts">
              <div className="chart-box">
                <h3>Sessions by Day</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={analytics.sessionsPerDay}>
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-box">
                <h3>Users by Role</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={analytics.usersByRole}
                      dataKey="count"
                      nameKey="role"
                      outerRadius={90}
                      label
                    >
                      {analytics.usersByRole.map((_, index) => (
                        <Cell key={index} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="management-summary">
              <h3>Management Interpretation</h3>
              <p>
                The busiest academic day is <strong>{analytics.busiestDay.day}</strong>,
                which may require more venue supervision and timetable monitoring.
                The most used venue is <strong>{analytics.mostUsedVenue.venue}</strong>,
                showing high demand for that space. Active conflicts should be
                reviewed before publishing the final timetable.
              </p>
            </div>
          </>
        )}

        {tab === "users" && (
          <>
            <h2>User Distribution by Role</h2>
            <ReportBar data={data.usersByRole} xKey="role" yKey="count" />
            <ReportTable headers={["Role", "Count"]} rows={data.usersByRole.map((u) => [u.role, u.count])} />
          </>
        )}

        {tab === "venue" && (
          <>
            <h2>Venue Utilization Report</h2>
            <ReportBar data={data.venueUsage} xKey="venue" yKey="percent" />
            <ReportTable
              headers={["Venue", "Sessions", "Usage"]}
              rows={data.venueUsage.map((v) => [v.venue, v.sessions, `${v.percent}%`])}
            />
          </>
        )}

        {tab === "sessions" && (
          <>
            <h2>Daily Timetable Distribution</h2>
            <ReportBar data={analytics.sessionsPerDay} xKey="day" yKey="count" />
            <ReportTable
              headers={["Day", "Sessions", "Workload Level"]}
              rows={analytics.sessionsPerDay.map((s) => [
                s.day,
                s.count,
                s.count >= analytics.busiestDay.count ? "High" : "Normal",
              ])}
            />
          </>
        )}

        {tab === "conflicts" && (
          <>
            <h2>Conflict and Risk Report</h2>
            <ReportTable
              headers={["Title", "Issue", "Details", "Status"]}
              rows={data.conflicts.map((c) => [
                c.title,
                c.issue,
                c.details,
                c.status,
              ])}
            />
          </>
        )}

        {tab === "events" && (
          <>
            <h2>Special Venue Events</h2>
            <ReportTable
              headers={["Title", "Venue", "Day", "Time"]}
              rows={data.specialEvents.map((e) => [
                e.title,
                e.venue,
                e.day,
                e.time,
              ])}
            />
          </>
        )}
      </div>
    </div>
  );
}

function ReportBar({ data, xKey, yKey }) {
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          <Bar dataKey={yKey} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ReportTable({ headers, rows }) {
  return (
    <table className="report-table">
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header}>{header}</th>
          ))}
        </tr>
      </thead>

      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={headers.length}>No records found</td>
          </tr>
        ) : (
          rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}