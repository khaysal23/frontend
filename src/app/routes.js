import { Routes, Route } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";
import SignUpPage from "../pages/auth/SignUpPage";

// STUDENT
import StudentDashboard from "../pages/student/StudentDashboard";
import StudentProfile from "../pages/student/StudentProfile";
import MyTimetablePage from "../pages/student/MyTimetablePage";

// LECTURER
import LecturerDashboard from "../pages/lecturer/LecturerDashboard";
import LecturerTimetable from "../pages/lecturer/LecturerTimetable";

// ADMIN
import AdminDashboard from "../pages/admin/AdminDashboard";
import UserManagement from "../pages/admin/UserManagement";
import VenueManagement from "../pages/admin/VenueManagement";
import RoleManagement from "../pages/admin/RoleManagement";
import TimetableCreation from "../pages/admin/TimetableCreation";
import VenueEventsPage from "../pages/admin/VenueEventsPage";
import ConflictAlerts from "../pages/admin/ConflictAlerts";
import Reports from "../pages/admin/Reports";
import CourseManagement from "../pages/admin/CourseManagement";

// SHARED
import FreeVenues from "../pages/shared/FreeVenues";
import VenueEvents from "../pages/shared/VenueEvents";
import Notifications from "../pages/shared/Notifications";

// LAYOUT + SECURITY
import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import RoleGuard from "../components/layout/RoleGuard";


export default function RoutesConfig() {
  return (
    <Routes>

      {/* PUBLIC */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />

      {/* PROTECTED AREA */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >

        {/* ================= ADMIN ================= */}
        <Route
          path="/admin"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <AdminDashboard />
            </RoleGuard>
          }
        />

        <Route
          path="/users"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <UserManagement />
            </RoleGuard>
          }
        />

        <Route
          path="/roles"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <RoleManagement />
            </RoleGuard>
          }
        />

        <Route
          path="/timetable-create"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <TimetableCreation />
            </RoleGuard>
          }
        />

        <Route
          path="/venues"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <VenueManagement />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/venue-events"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <VenueEventsPage />
            </RoleGuard>
          }
        />

        <Route
          path="/conflicts"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <ConflictAlerts />
            </RoleGuard>
          }
        />

        <Route
          path="/reports"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <Reports />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/courses"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <CourseManagement />
            </RoleGuard>
          }
        />

        {/* ================= STUDENT ================= */}
        <Route
          path="/student"
          element={
            <RoleGuard allowedRoles={["student"]}>
              <StudentDashboard />
            </RoleGuard>
          }
        />

        <Route
          path="/student/timetable"
          element={
            <RoleGuard allowedRoles={["student"]}>
              <MyTimetablePage />
            </RoleGuard>
          }
        />

        <Route
          path="/profile"
          element={
            <RoleGuard allowedRoles={["student"]}>
              <StudentProfile />
            </RoleGuard>
          }
        />

        {/* ================= LECTURER ================= */}
        <Route
          path="/lecturer"
          element={
            <RoleGuard allowedRoles={["lecturer"]}>
              <LecturerDashboard />
            </RoleGuard>
          }
        />

        <Route
          path="/lecturer/timetable"
          element={
            <RoleGuard allowedRoles={["lecturer"]}>
              <LecturerTimetable />
            </RoleGuard>
          }
        />

        {/* ================= SHARED ================= */}
        <Route
          path="/free-venues"
          element={
            <RoleGuard allowedRoles={["admin", "lecturer", "student"]}>
              <FreeVenues />
            </RoleGuard>
          }
        />

        <Route
          path="/venue-events"
          element={
            <RoleGuard allowedRoles={["admin", "lecturer", "student"]}>
              <VenueEvents />
            </RoleGuard>
          }
        />

        <Route
          path="/notifications"
          element={
            <RoleGuard allowedRoles={["admin", "lecturer", "student"]}>
              <Notifications />
            </RoleGuard>
          }
        />

      </Route>
    </Routes>
  );
}