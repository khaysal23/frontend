import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  getNotifications,
  markAllNotificationsRead,
} from "../services/notificationService";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const normalizeNotification = (item) => ({
    ...item,
    read: item.readStatus ?? item.read ?? false,
  });

  const loadNotifications = useCallback(async () => {
    try {
      setLoadingNotifications(true);

      const data = await getNotifications();

      setNotifications(
        Array.isArray(data) ? data.map(normalizeNotification) : []
      );
    } catch (error) {
      console.error("Failed to load notifications", error);
    } finally {
      setLoadingNotifications(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const addLiveNotification = useCallback((notification) => {
    if (!notification) return;

    const formatted = normalizeNotification(notification);

    setNotifications((prev) => {
      const exists = prev.some((item) => item.id === formatted.id);

      if (exists) {
        return prev;
      }

      return [formatted, ...prev];
    });
  }, []);

  const markAllRead = async () => {
    try {
      const data = await markAllNotificationsRead();

      setNotifications(
        Array.isArray(data) ? data.map(normalizeNotification) : []
      );
    } catch (error) {
      console.error("Failed to mark notifications read", error);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loadingNotifications,
        loadNotifications,
        addLiveNotification,
        markAllRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}