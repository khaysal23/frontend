import { useState } from "react";
import "./RescheduleModal.css";

export default function RescheduleModal({ open, onClose, onSave, data }) {
  const [form, setForm] = useState({
    day: data?.day || "",
    time: data?.time || "",
    room: data?.room || "",
  });

  if (!open) return null;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = () => {
    if (!form.day || !form.time || !form.room) {
      alert("Fill all fields");
      return;
    }

    onSave(form);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3>Reschedule Class</h3>

        <input
          name="day"
          placeholder="Day"
          value={form.day}
          onChange={handleChange}
        />

        <input
          name="time"
          placeholder="Time"
          value={form.time}
          onChange={handleChange}
        />

        <input
          name="room"
          placeholder="Room"
          value={form.room}
          onChange={handleChange}
        />

        <div className="modal-actions">
          <button onClick={handleSave}>Save</button>
          <button onClick={onClose} className="cancel">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}