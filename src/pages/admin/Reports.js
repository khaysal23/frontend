import { useEffect, useState } from "react";
import { FaPrint, FaFileCsv } from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getReports } from "../../services/reportService";
import "./Reports.css";

export default function Reports() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("users");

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

  const handlePrint = () => {
    window.print();
  };

  const downloadCSV = () => {
    if (!data) return;

    let headers = [];
    let rows = [];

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
    link.download = `${tab}_report.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  if (!data) {
    return <p>Loading reports...</p>;
  }

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Real-time analytics generated from database records.</p>
        </div>

        <div className="report-actions">
          <button className="print-btn" onClick={handlePrint}>
            <FaPrint /> Print
          </button>

          <button className="csv-btn" onClick={downloadCSV}>
            <FaFileCsv /> CSV
          </button>
        </div>
      </div>

      <div className="reports-stats">
        <div className="report-stat-card">
          <h2>{data.totalUsers}</h2>
          <p>Total Users</p>
        </div>

        <div className="report-stat-card">
          <h2>{data.totalCourses}</h2>
          <p>Total Courses</p>
        </div>

        <div className="report-stat-card">
          <h2>{data.totalVenues}</h2>
          <p>Total Venues</p>
        </div>

        <div className="report-stat-card">
          <h2>{data.totalSessions}</h2>
          <p>Total Sessions</p>
        </div>
      </div>

      <div className="report-tabs">
        <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>
          Users
        </button>

        <button className={tab === "venue" ? "active" : ""} onClick={() => setTab("venue")}>
          Venue Usage
        </button>

        <button className={tab === "sessions" ? "active" : ""} onClick={() => setTab("sessions")}>
          Sessions
        </button>

        <button className={tab === "conflicts" ? "active" : ""} onClick={() => setTab("conflicts")}>
          Conflicts
        </button>

        <button className={tab === "events" ? "active" : ""} onClick={() => setTab("events")}>
          Special Events
        </button>
      </div>

      <div className="report-panel">
        {tab === "users" && (
          <>
            <h2>Users by Role</h2>

            <div className="chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.usersByRole}>
                  <XAxis dataKey="role" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <table className="report-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {data.usersByRole.map((item, index) => (
                  <tr key={index}>
                    <td>{item.role}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {tab === "venue" && (
          <>
            <h2>Venue Usage</h2>

            <div className="chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.venueUsage}>
                  <XAxis dataKey="venue" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="percent" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <table className="report-table">
              <thead>
                <tr>
                  <th>Venue</th>
                  <th>Sessions</th>
                  <th>Usage</th>
                </tr>
              </thead>
              <tbody>
                {data.venueUsage.map((item, index) => (
                  <tr key={index}>
                    <td>{item.venue}</td>
                    <td>{item.sessions}</td>
                    <td>{item.percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {tab === "sessions" && (
          <>
            <h2>Sessions Per Day</h2>

            <div className="chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.sessionsPerDay}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <table className="report-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Sessions</th>
                </tr>
              </thead>
              <tbody>
                {data.sessionsPerDay.map((item, index) => (
                  <tr key={index}>
                    <td>{item.day}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {tab === "conflicts" && (
          <>
            <h2>Conflict Report</h2>

            <table className="report-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Issue</th>
                  <th>Details</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {data.conflicts.map((item, index) => (
                  <tr key={index}>
                    <td>{item.title}</td>
                    <td>{item.issue}</td>
                    <td>{item.details}</td>
                    <td className={item.status === "Resolved" ? "resolved" : "pending"}>
                      {item.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {tab === "events" && (
          <>
            <h2>Special Venue Events</h2>

            <table className="report-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Venue</th>
                  <th>Day</th>
                  <th>Time</th>
                </tr>
              </thead>

              <tbody>
                {data.specialEvents.map((item, index) => (
                  <tr key={index}>
                    <td>{item.title}</td>
                    <td>{item.venue}</td>
                    <td>{item.day}</td>
                    <td>{item.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}