import API_BASE_URL, { getAuthHeaders } from "./api";
import { getErrorMessage } from "./errorHandler";

export async function getTimetable() {
  return getAllTimetableEntries();
}

export async function getAllTimetableEntries() {
  const response = await fetch(`${API_BASE_URL}/timetable`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to load timetable");
    throw new Error(message);
  }

  return response.json();
}

export async function searchTimetable(keyword) {
  const response = await fetch(
    `${API_BASE_URL}/timetable/search?keyword=${encodeURIComponent(keyword)}`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to search timetable");
    throw new Error(message);
  }

  return response.json();
}

export async function getLecturerTimetable(lecturer, date) {
  const params = new URLSearchParams();
  params.append("lecturer", lecturer);

  if (date) {
    params.append("date", date);
  }

  const response = await fetch(
    `${API_BASE_URL}/timetable/lecturer?${params.toString()}`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to load lecturer timetable"
    );
    throw new Error(message);
  }

  return response.json();
}

export async function getStudentTimetable(programme, year, semester, date) {
  const params = new URLSearchParams();

  params.append("programme", programme);
  params.append("year", year);
  params.append("semester", semester);

  if (date) {
    params.append("date", date);
  }

  const response = await fetch(
    `${API_BASE_URL}/timetable/student?${params.toString()}`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to fetch student timetable"
    );
    throw new Error(message);
  }

  return response.json();
}

export async function createTimetableEntry(entry) {
  const response = await fetch(`${API_BASE_URL}/timetable`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(entry),
  });

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to create timetable entry"
    );
    throw new Error(message);
  }

  return response.json();
}

export async function cancelTimetableEntry(id, date, reason = "") {
  const response = await fetch(
    `${API_BASE_URL}/timetable/${id}/cancel?date=${encodeURIComponent(
      date
    )}&reason=${encodeURIComponent(reason)}`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to cancel session");
    throw new Error(message);
  }
}

export async function rescheduleTimetableEntry(id, date, entry, reason = "") {
  const response = await fetch(
    `${API_BASE_URL}/timetable/${id}/reschedule?date=${encodeURIComponent(
      date
    )}&reason=${encodeURIComponent(reason)}`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(entry),
    }
  );

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to reschedule session"
    );
    throw new Error(message);
  }
}

export async function deleteTimetableEntry(id) {
  const response = await fetch(`${API_BASE_URL}/timetable/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await getErrorMessage(
      response,
      "Failed to delete timetable"
    );
    throw new Error(message);
  }
}