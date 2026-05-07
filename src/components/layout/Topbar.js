import { FaBell, FaSignOutAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import "./Topbar.css";

export default function Topbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="topbar">
      <div className="topbar-user">
        <h2>{user?.role || "Dashboard"}</h2>
        <p>{user?.name || "User"}</p>
      </div>

      <div className="topbar-actions">
        <button
          className="topbar-bell"
          type="button"
          onClick={() => navigate("/notifications")}
        >
          <FaBell />
          {unreadCount > 0 && <span>{unreadCount}</span>}
        </button>

        <button className="logout-btn" type="button" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </div>
  );
}