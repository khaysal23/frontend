import { createContext, useContext, useEffect, useState } from "react";
import {
  connectTimetableSocket,
  disconnectTimetableSocket,
} from "../services/timetableSocket";
import { useNotifications } from "./NotificationContext";

const TimetableContext = createContext(null);

export function TimetableProvider({ children }) {
  const [lastTimetableEvent, setLastTimetableEvent] = useState(null);
  const { addLiveNotification } = useNotifications();

  useEffect(() => {
    const socketClient = connectTimetableSocket((event) => {
      setLastTimetableEvent(event);

      // IMPORTANT:
      // Add notification to bell/page only.
      // Do NOT call showToast here.
      if (event.notification) {
        addLiveNotification(event.notification);
      }
    });

    return () => {
      disconnectTimetableSocket();

      if (socketClient) {
        socketClient.deactivate();
      }
    };
  }, [addLiveNotification]);

  return (
    <TimetableContext.Provider value={{ lastTimetableEvent }}>
      {children}
    </TimetableContext.Provider>
  );
}

export function useTimetable() {
  return useContext(TimetableContext);
}