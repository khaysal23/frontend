import { useState } from "react";
import { Outlet } from "react-router-dom";
import "./DashboardLayout.css";
import AppSidebar from "../sidebar/AppSidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "" : "sidebar-closed"}`}>
      {!sidebarOpen && (
        <button
        type="button"
        className="floating-sidebar-open-btn"
        onClick={() => setSidebarOpen(true)}
        >
          ☰
        </button>
      )}
      <AppSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="dashboard-main">
        <Topbar toggleSidebar={toggleSidebar} />

        <main className="dashboard-content">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}