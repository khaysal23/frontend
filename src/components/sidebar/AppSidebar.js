import "./AppSidebar.css";
import { NavLink } from "react-router-dom";
import {
  FaGraduationCap,
  FaThLarge,
  FaUserCircle,
  FaCalendarAlt,
  FaDoorOpen,
  FaCalendarTimes,
  FaBell,
  FaUsers,
  FaShieldAlt,
  FaCalendarPlus,
  FaBuilding,
  FaExclamationTriangle,
  FaRegFileAlt,
  FaBookOpen,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

export default function AppSidebar({ sidebarOpen }) {
  const { user, hasPermission } = useAuth();
  if (!user) return null;

  return (
    <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
      <div className="sidebar-logo">
        <FaGraduationCap />
        <span>COICT TMS</span>
      </div>

      <p className="sidebar-title">Navigation</p>

      <nav className="sidebar-nav">
        {user?.role === "student" && (
          <>
            <NavLink to="/student" end className="sidebar-link">
              <FaThLarge /> <span>Dashboard</span>
            </NavLink>

            <NavLink to="/profile" className="sidebar-link">
              <FaUserCircle /> <span>My Profile</span>
            </NavLink>

            <NavLink to="/student/timetable" className="sidebar-link">
              <FaCalendarAlt /> <span>My Timetable</span>
            </NavLink>

            <NavLink to="/free-venues" className="sidebar-link">
              <FaDoorOpen /> <span>Free Venues</span>
            </NavLink>

            <NavLink to="/venue-events" className="sidebar-link">
              <FaCalendarTimes /> <span>Special Venue Events</span>
            </NavLink>

            <NavLink to="/notifications" className="sidebar-link">
              <FaBell /> <span>Notifications</span>
            </NavLink>
          </>
        )}

        {user?.role === "lecturer" && (
          <>
            <NavLink to="/lecturer" end className="sidebar-link">
              <FaThLarge /> <span>Dashboard</span>
            </NavLink>

            <NavLink to="/lecturer/timetable" className="sidebar-link">
              <FaCalendarAlt /> <span>My Timetable</span>
            </NavLink>

            <NavLink to="/free-venues" className="sidebar-link">
              <FaDoorOpen /> <span>Free Venues</span>
            </NavLink>

            <NavLink to="/venue-events" className="sidebar-link">
              <FaCalendarTimes /> <span>Special Venue Events</span>
            </NavLink>

            <NavLink to="/notifications" className="sidebar-link">
              <FaBell /> <span>Notifications</span>
            </NavLink>
          </>
        )}

        {user?.role === "admin" && (
          <>
            <NavLink to="/admin" end className="sidebar-link">
              <FaThLarge /> <span>Dashboard</span>
            </NavLink>

            <NavLink to="/users" className="sidebar-link">
              <FaUsers /> <span>User Management</span>
            </NavLink>

            <NavLink to="/roles" className="sidebar-link">
              <FaShieldAlt /> <span>Role Management</span>
            </NavLink>

            <NavLink to="/timetable-create" className="sidebar-link">
              <FaCalendarPlus /> <span>Timetable Creation</span>
            </NavLink>

            <NavLink to="/venues" className="sidebar-link">
              <FaBuilding /> <span>Venue Management</span>
            </NavLink>

            <NavLink to="/admin/courses" className="sidebar-link">
              <FaBookOpen /> <span>Course Management</span>
            </NavLink>

            <NavLink to="/free-venues" className="sidebar-link">
              <FaDoorOpen /> <span>Free Venues</span>
            </NavLink>

            <NavLink to="/admin/venue-events" className="sidebar-link">
              <FaCalendarTimes /> <span>Special Venue Events</span>
            </NavLink>

            <NavLink to="/conflicts" className="sidebar-link">
              <FaExclamationTriangle /> <span>Conflict Alerts</span>
            </NavLink>

            <NavLink to="/reports" className="sidebar-link">
              <FaRegFileAlt /> <span>Reports</span>
            </NavLink>

            <NavLink to="/notifications" className="sidebar-link">
              <FaBell /> <span>Notifications</span>
            </NavLink>
          
        
          </>
        )}
      </nav>
    </aside>
  );
}