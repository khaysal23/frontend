import { useState } from "react";
import "./DashboardLayout.css";
import AppSidebar from "../sidebar/AppSidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";
import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "" : "sidebar-closed"}`}>
      <AppSidebar sidebarOpen={sidebarOpen} />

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