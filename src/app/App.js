import { BrowserRouter } from "react-router-dom";
import RoutesConfig from "./routes";

import { AuthProvider } from "../context/AuthContext";
import { NotificationProvider } from "../context/NotificationContext";
import { VenueProvider } from "../context/VenueContext";
import { TimetableProvider } from "../context/TimetableContext";

import ToastContainer from "../components/common/ToastContainer";

export default function App() {
  return (
    <AuthProvider>

      {/* 🔥 MUST COME FIRST (used by others) */}
      <NotificationProvider>

        <VenueProvider>

          {/* 🔥 depends on Notification + Venue */}
          <TimetableProvider>

            <BrowserRouter>

              <RoutesConfig />

              {/* GLOBAL TOAST UI */}
              <ToastContainer />

            </BrowserRouter>

          </TimetableProvider>

        </VenueProvider>

      </NotificationProvider>

    </AuthProvider>
  );
}