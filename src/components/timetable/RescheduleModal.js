import "./RescheduleModal.css";
import { useState } from "react";

export default function RescheduleModal({ isOpen, onClose, onSave }) {
  const [day, setDay] = useState("monday");
  const [time, setTime] = useState("8:00 - 10:00");

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">

        <h3>Reschedule Class</h3>

        <select onChange={(e) => setDay(e.target.value)}>
          <option value="monday">Monday</option>
          <option value="tuesday">Tuesday</option>
          <option value="wednesday">Wednesday</option>
          <option value="thursday">Thursday</option>
          <option value="friday">Friday</option>
        </select>

        <select onChange={(e) => setTime(e.target.value)}>
          <option>8:00 - 10:00</option>
          <option>10:00 - 12:00</option>
          <option>14:00 - 16:00</option>
        </select>

        <div className="actions">
          <button onClick={onClose}>Cancel</button>
          <button onClick={() => onSave({ day, time })}>
            Save
          </button>
        </div>

      </div>
    </div>
  );
}