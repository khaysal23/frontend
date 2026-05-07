import { useEffect, useState } from "react";
import {
  FaUsers,
  FaBuilding,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaCalendarTimes,
  FaBell,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { getAdminDashboardSummary } from "../../services/dashboardService";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    totalUsers: 0,
    totalVenues: 0,
    totalSessions: 0,
    activeConflicts: 0,
    specialEvents: 0,
    notifications: 0,
  });

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      const data = await getAdminDashboardSummary();
      setSummary(data);
    } catch (error) {
      console.error(error);
      alert("Failed to load dashboard summary");
    }
  };

  const cards = [
    {
      title: "Total Users",
      value: summary.totalUsers,
      icon: <FaUsers />,
      path: "/users",
    },
    {
      title: "Total Venues",
      value: summary.totalVenues,
      icon: <FaBuilding />,
      path: "/venues",
    },
    {
      title: "Timetable Sessions",
      value: summary.totalSessions,
      icon: <FaCalendarAlt />,
      path: "/timetable-create",
    },
    {
      title: "Active Conflicts",
      value: summary.activeConflicts,
      icon: <FaExclamationTriangle />,
      path: "/conflicts",
    },
    {
      title: "Special Events",
      value: summary.specialEvents,
      icon: <FaCalendarTimes />,
      path: "/admin/venue-events",
    },
    {
      title: "Notifications",
      value: summary.notifications,
      icon: <FaBell />,
      path: "/notifications",
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of system activity and timetable operations</p>
      </div>

      <div className="admin-card-grid">
        {cards.map((card) => (
          <div
            className="admin-summary-card"
            key={card.title}
            onClick={() => navigate(card.path)}
          >
            <div className="admin-summary-icon">{card.icon}</div>

            <div>
              <h2>{card.value}</h2>
              <p>{card.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-actions-panel">
        <h2>Quick Actions</h2>

        <div className="admin-actions-grid">
          <button onClick={() => navigate("/users")}>Manage Users</button>
          <button onClick={() => navigate("/roles")}>Manage Roles</button>
          <button onClick={() => navigate("/timetable-create")}>
            Create Timetable
          </button>
          <button onClick={() => navigate("/venues")}>Manage Venues</button>
          <button onClick={() => navigate("/conflicts")}>View Conflicts</button>
          <button onClick={() => navigate("/reports")}>View Reports</button>
        </div>
      </div>
    </div>
  );
}