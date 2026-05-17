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
  FaFileExcel,
  FaFileUpload,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

export default function AppSidebar({ sidebarOpen, setSidebarOpen }) {
  const { user, hasPermission } = useAuth();

  if (!user) return null;

  const canAccess = (permission) => {
    if (user.role === "admin") return true;
    if (!hasPermission) return true;
    return hasPermission(permission);
  };

  return (
    <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
      <button
        type="button"
        className="sidebar-close-btn"
        onClick={() => setSidebarOpen(false)}
        title="Close sidebar"
      >
        ×
      </button>

      <div className="sidebar-logo">
        <FaGraduationCap />
        <span>COICT TMS</span>
      </div>

      <p className="sidebar-title">Navigation</p>

      <nav className="sidebar-nav">
        {user.role === "student" && (
          <>
            {canAccess("dashboard") && (
              <NavLink to="/student" end className="sidebar-link">
                <FaThLarge /> <span>Dashboard</span>
              </NavLink>
            )}

            <NavLink to="/profile" className="sidebar-link">
              <FaUserCircle /> <span>My Profile</span>
            </NavLink>

            {canAccess("timetable") && (
              <NavLink to="/student/timetable" className="sidebar-link">
                <FaCalendarAlt /> <span>My Timetable</span>
              </NavLink>
            )}

            {canAccess("freeVenues") && (
              <NavLink to="/free-venues" className="sidebar-link">
                <FaDoorOpen /> <span>Free Venues</span>
              </NavLink>
            )}

            {canAccess("venueEvents") && (
              <NavLink to="/venue-events" className="sidebar-link">
                <FaCalendarTimes /> <span>Special Venue Events</span>
              </NavLink>
            )}

            {canAccess("notifications") && (
              <NavLink to="/notifications" className="sidebar-link">
                <FaBell /> <span>Notifications</span>
              </NavLink>
            )}
          </>
        )}

        {user.role === "lecturer" && (
          <>
            {canAccess("dashboard") && (
              <NavLink to="/lecturer" end className="sidebar-link">
                <FaThLarge /> <span>Dashboard</span>
              </NavLink>
            )}

            {canAccess("timetable") && (
              <NavLink to="/lecturer/timetable" className="sidebar-link">
                <FaCalendarAlt /> <span>My Timetable</span>
              </NavLink>
            )}

            {canAccess("freeVenues") && (
              <NavLink to="/free-venues" className="sidebar-link">
                <FaDoorOpen /> <span>Free Venues</span>
              </NavLink>
            )}

            {canAccess("venueEvents") && (
              <NavLink to="/venue-events" className="sidebar-link">
                <FaCalendarTimes /> <span>Special Venue Events</span>
              </NavLink>
            )}

            {canAccess("notifications") && (
              <NavLink to="/notifications" className="sidebar-link">
                <FaBell /> <span>Notifications</span>
              </NavLink>
            )}
          </>
        )}

        {user.role === "admin" && (
          <>
            {canAccess("dashboard") && (
              <NavLink to="/admin" end className="sidebar-link">
                <FaThLarge /> <span>Dashboard</span>
              </NavLink>
            )}

            {canAccess("users") && (
              <NavLink to="/users" className="sidebar-link">
                <FaUsers /> <span>User Management</span>
              </NavLink>
            )}

            {canAccess("verified-students") && (
              <NavLink to="/admin/verified-students" className="sidebar-link">
                <FaFileExcel /> <span>Verified Students</span>
              </NavLink>
            )}

            {canAccess("roles") && (
              <NavLink to="/roles" className="sidebar-link">
                <FaShieldAlt /> <span>Role Management</span>
              </NavLink>
            )}

            {canAccess("timetable") && (
              <>
                <NavLink to="/timetable-create" className="sidebar-link">
                  <FaCalendarPlus /> <span>Timetable Creation</span>
                </NavLink>
<NavLink to="/timetable-bulk-upload" className="sidebar-link">
  <FaFileUpload /> <span>Bulk Upload</span>
</NavLink>
                <NavLink to="/admin/timetable" className="sidebar-link">
                  <FaCalendarAlt /> <span>View Timetable</span>
                </NavLink>
              </>
            )}

            {canAccess("venues") && (
              <NavLink to="/venues" className="sidebar-link">
                <FaBuilding /> <span>Venue Management</span>
              </NavLink>
            )}

            {canAccess("courses") && (
              <NavLink to="/admin/courses" className="sidebar-link">
                <FaBookOpen /> <span>Course Management</span>
              </NavLink>
            )}

            {canAccess("freeVenues") && (
              <NavLink to="/free-venues" className="sidebar-link">
                <FaDoorOpen /> <span>Free Venues</span>
              </NavLink>
            )}

            {canAccess("venueEvents") && (
              <NavLink to="/admin/venue-events" className="sidebar-link">
                <FaCalendarTimes /> <span>Special Venue Events</span>
              </NavLink>
            )}

            {canAccess("conflicts") && (
              <NavLink to="/conflicts" className="sidebar-link">
                <FaExclamationTriangle /> <span>Conflict Alerts</span>
              </NavLink>
            )}

            {canAccess("reports") && (
              <NavLink to="/reports" className="sidebar-link">
                <FaRegFileAlt /> <span>Reports</span>
              </NavLink>
            )}

            {canAccess("notifications") && (
              <NavLink to="/notifications" className="sidebar-link">
                <FaBell /> <span>Notifications</span>
              </NavLink>
            )}
          </>
        )}
      </nav>
    </aside>
  );
}