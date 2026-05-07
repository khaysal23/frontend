import "./TimetableCard.css";

export default function TimetableCard({
  data,
  role,
  onCancel,
  onReschedule,
}) {
  if (!data) return <div className="empty">—</div>;

  return (
    <div
      className={`card 
        ${data.cancelled ? "cancelled" : ""}
        ${data.conflict ? "conflict" : ""}
      `}
    >
      <strong>{data.course}</strong>
      <p>{data.day} - {data.time}</p>
      <p>{data.room}</p>

      {data.conflict && (
        <p style={{ color: "red", fontSize: "12px" }}>
          ⚠ Conflict
        </p>
      )}

      {role === "lecturer" && !data.cancelled && (
        <div className="actions">
          <button onClick={() => onCancel(data.id)}>Cancel</button>
          <button onClick={() => onReschedule(data)}>Reschedule</button>
        </div>
      )}
    </div>
  );
}