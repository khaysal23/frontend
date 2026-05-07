import { useNotifications } from "../../context/NotificationContext";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import LoadingState from "../../components/ui/LoadingState";
import "./Notifications.css";

export default function Notifications() {
  const { notifications, markAllRead, loadingNotifications } =
    useNotifications();

  return (
    <div className="notifications-page">
      <PageHeader
        title="Notifications"
        subtitle="Live timetable updates, cancellations, and reschedules."
        action={
          notifications.length > 0 ? (
            <Button variant="secondary" onClick={markAllRead}>
              Mark All Read
            </Button>
          ) : null
        }
      />

      {loadingNotifications ? (
        <LoadingState text="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          message="Timetable updates will appear here."
        />
      ) : (
        <div className="notifications-list page-card">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`notification-item ${item.read ? "read" : "unread"}`}
            >
              <div>
                <h3>{item.message}</h3>
                <p>{item.time}</p>
              </div>

              {!item.read && <span>New</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}