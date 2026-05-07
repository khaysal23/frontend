import { useEffect, useState } from "react";
import { FaExclamationTriangle } from "react-icons/fa";
import {
  getConflicts,
  resolveConflict,
  dismissConflict,
} from "../../services/conflictService";
import { useToast } from "../../context/ToastContext";
import PageHeader from "../../components/ui/PageHeader";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import "./ConflictAlerts.css";

export default function ConflictAlerts() {
  const { showToast } = useToast();

  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadConflicts = async () => {
    try {
      setLoading(true);
      const data = await getConflicts();
      setConflicts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast("Failed to load conflicts", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConflicts();
  }, []);

  const handleResolve = async (id) => {
    try {
      const updated = await resolveConflict(id);

      setConflicts((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );

      showToast("Conflict marked as resolved");
    } catch (error) {
      console.error(error);
      showToast("Failed to resolve conflict", "error");
    }
  };

  const handleDismiss = async (id) => {
    try {
      await dismissConflict(id);
      setConflicts((prev) => prev.filter((item) => item.id !== id));
      showToast("Conflict dismissed");
    } catch (error) {
      console.error(error);
      showToast("Failed to dismiss conflict", "error");
    }
  };

  return (
    <div className="conflict-page">
      <PageHeader
        title="Conflict Alerts"
        subtitle="Review timetable clashes, venue conflicts, and lecturer assignment issues."
      />

      {loading ? (
        <LoadingState text="Loading conflicts..." />
      ) : conflicts.length === 0 ? (
        <EmptyState
          title="No conflicts found"
          message="The timetable currently has no active conflict alerts."
        />
      ) : (
        <div className="conflict-list">
          {conflicts.map((conflict) => (
            <div className="conflict-card page-card" key={conflict.id}>
              <div className="conflict-icon">
                <FaExclamationTriangle />
              </div>

              <div className="conflict-content">
                <div className="conflict-top">
                  <h2>{conflict.title}</h2>
                  <span
                    className={
                      conflict.status === "Resolved"
                        ? "status resolved"
                        : "status pending"
                    }
                  >
                    {conflict.status}
                  </span>
                </div>

                <p className="conflict-message">{conflict.message}</p>

                <p className="conflict-details">{conflict.details}</p>

                <div className="suggestion-box">
                  <strong>Suggestion:</strong> {conflict.suggestion}
                </div>

                <div className="conflict-actions">
                  {conflict.status !== "Resolved" && (
                    <Button
                      variant="success"
                      onClick={() => handleResolve(conflict.id)}
                    >
                      Mark Resolved
                    </Button>
                  )}

                  <Button
                    variant="secondary"
                    onClick={() => handleDismiss(conflict.id)}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}