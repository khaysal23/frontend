import { Routes, Route } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";
import SignUpPage from "../pages/auth/SignUpPage";
import SignupOptionsPage from "../pages/auth/SignupOptionsPage";
import StaffSignupPage from "../pages/auth/StaffSignupPage";

import StudentDashboard from "../pages/student/StudentDashboard";
import StudentProfile from "../pages/student/StudentProfile";
import MyTimetablePage from "../pages/student/MyTimetablePage";

import LecturerDashboard from "../pages/lecturer/LecturerDashboard";
import LecturerTimetable from "../pages/lecturer/LecturerTimetable";

import AdminDashboard from "../pages/admin/AdminDashboard";
import UserManagement from "../pages/admin/UserManagement";
import VerifiedStudentUpload from "../pages/admin/VerifiedStudentUpload";
import VenueManagement from "../pages/admin/VenueManagement";
import RoleManagement from "../pages/admin/RoleManagement";
import TimetableCreation from "../pages/admin/TimetableCreation";
import TimetableBulkUpload from "../pages/admin/TimetableBulkUpload";
import AdminTimetableView from "../pages/admin/AdminTimetableView";
import VenueEventsPage from "../pages/admin/VenueEventsPage";
import ConflictAlerts from "../pages/admin/ConflictAlerts";
import Reports from "../pages/admin/Reports";
import CourseManagement from "../pages/admin/CourseManagement";

import FreeVenues from "../pages/shared/FreeVenues";
import VenueEvents from "../pages/shared/VenueEvents";
import Notifications from "../pages/shared/Notifications";

import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import RoleGuard from "../components/layout/RoleGuard";

export default function RoutesConfig() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/signup-options" element={<SignupOptionsPage />} />
<Route path="/staff-signup" element={<StaffSignupPage />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/admin"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <AdminDashboard />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/timetable"
          element={
            <RoleGuard allowedRoles={["admin"]}>
              <AdminTimetableView />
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
  path="/admin/verified-students"
  element={
    <RoleGuard allowedRoles={["admin"]}>
      <VerifiedStudentUpload />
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
  path="/timetable-bulk-upload"
  element={
    <RoleGuard allowedRoles={["admin"]}>
      <TimetableBulkUpload />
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