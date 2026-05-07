import "./Heatmap.css";
import { useTimetable } from "../../context/TimetableContext";

export default function ConflictHeatmap() {
  const { timetable, jumpToTime } = useTimetable();

  const getIntensity = (row) => {
    let count = 0;
    Object.values(row).forEach((c) => {
      if (c && typeof c === "object") count++;
    });
    return count;
  };

  return (
    <div className="heatmap">
      {timetable.map((row) => {
        const intensity = getIntensity(row);

        return (
          <div
            key={row.time}
            className="heat-cell"
            onClick={() => jumpToTime(row.time)} // 🔥 CLICK ACTION
            style={{
              background:
                intensity > 3
                  ? "#e53935"
                  : intensity > 1
                  ? "#ffb300"
                  : "#43a047",
            }}
          >
            {row.time}
          </div>
        );
      })}
    </div>
  );
}