// src/utils/conflictEngine.js

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const TIMES = ["8:00 - 10:00", "10:00 - 12:00", "14:00 - 16:00"];

// 🔴 Check if slot is blocked by event
export const isEventConflict = (events, room, day, time) => {
  return events.some(
    (e) =>
      e.room === room &&
      e.day.toLowerCase() === day &&
      e.time === time
  );
};

// 🔴 Check if slot already has class
export const isClassConflict = (timetable, day, time) => {
  const row = timetable.find((r) => r.time === time);
  return row && row[day];
};

// 🧠 SMART SUGGESTION ENGINE
export const findBestSlot = (timetable, events, room) => {
  for (let time of TIMES) {
    for (let day of DAYS) {
      const classConflict = isClassConflict(timetable, day, time);
      const eventConflict = isEventConflict(events, room, day, time);

      if (!classConflict && !eventConflict) {
        return { day, time };
      }
    }
  }

  return null; // no slot available
};