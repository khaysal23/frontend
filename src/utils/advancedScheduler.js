// src/utils/advancedScheduler.js

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const TIMES = ["8:00 - 10:00", "10:00 - 12:00", "14:00 - 16:00"];

// CHECK CONFLICTS
const isConflict = (timetable, events, cls, day, time) => {
  const row = timetable.find((r) => r.time === time);

  // room conflict
  if (row?.[day]?.room === cls.room) return true;

  // lecturer conflict
  const lecturerConflict = Object.values(row || {}).some(
    (c) => c?.lecturer === cls.lecturer
  );
  if (lecturerConflict) return true;

  // event conflict
  const eventConflict = events.some(
    (e) =>
      e.room === cls.room &&
      e.day === day &&
      e.time === time
  );

  return eventConflict;
};

// 🧠 AUTO GENERATOR
export const generateTimetable = (classes, events) => {
  let timetable = TIMES.map((time) => ({
    time,
    monday: null,
    tuesday: null,
    wednesday: null,
    thursday: null,
    friday: null,
  }));

  // PRIORITY SORT (big + core first)
  const sorted = [...classes].sort(
    (a, b) => b.size + (b.core ? 50 : 0) - (a.size + (a.core ? 50 : 0))
  );

  sorted.forEach((cls) => {
    let placed = false;

    for (let time of TIMES) {
      for (let day of DAYS) {
        if (!isConflict(timetable, events, cls, day, time)) {
          const row = timetable.find((r) => r.time === time);
          row[day] = cls;
          placed = true;
          break;
        }
      }
      if (placed) break;
    }

    if (!placed) {
      cls.unassigned = true;
    }
  });

  return timetable;
};

// 🔥 AUTO FIX ENGINE
export const fixConflicts = (timetable, events) => {
  let fixed = JSON.parse(JSON.stringify(timetable));

  fixed.forEach((row) => {
    DAYS.forEach((day) => {
      const cls = row[day];
      if (!cls) return;

      const conflict = isConflict(fixed, events, cls, day, row.time);

      if (conflict) {
        // remove and reassign
        row[day] = null;

        for (let t of TIMES) {
          for (let d of DAYS) {
            if (!isConflict(fixed, events, cls, d, t)) {
              const targetRow = fixed.find((r) => r.time === t);
              targetRow[d] = cls;
              return;
            }
          }
        }
      }
    });
  });

  return fixed;
};