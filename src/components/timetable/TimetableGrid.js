import "./TimetableGrid.css";
import { useTimetable } from "../../context/TimetableContext";
import { useEffect } from "react";

export default function TimetableGrid() {
  const { timetable, highlightTime } = useTimetable();

  const days = ["monday", "tuesday", "wednesday", "thursday", "friday"];

  useEffect(() => {
    if (!highlightTime) return;

    const el = document.getElementById(`row-${highlightTime}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("highlight-row");

      setTimeout(() => {
        el.classList.remove("highlight-row");
      }, 2000);
    }
  }, [highlightTime]);

  return (
    <div className="timetable-wrapper">

      <div className="table-header">
        <div>Time</div>
        {days.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {timetable.map((row) => (
        <div key={row.time} id={`row-${row.time}`} className="table-row">

          <div>{row.time}</div>

          {days.map((day) => (
            <div key={day} className="cell">
              {row[day] && (
                <div className="card">
                  <strong>{row[day].course}</strong>
                  <p>{row[day].room}</p>
                </div>
              )}
            </div>
          ))}

        </div>
      ))}

    </div>
  );
}