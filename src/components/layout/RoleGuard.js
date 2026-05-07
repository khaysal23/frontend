import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RoleGuard({ allowedRoles, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    if (user.role === "lecturer") return <Navigate to="/lecturer" replace />;
    if (user.role === "student") return <Navigate to="/student" replace />;

    return <Navigate to="/" replace />;
  }

  return children;
}