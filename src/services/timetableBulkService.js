import API_BASE_URL, { getAuthHeaders } from "./api";
import { getErrorMessage } from "./errorHandler";

export async function previewTimetableUpload(file) {
  const formData = new FormData();
  formData.append("file", file);

  const headers = getAuthHeaders();
  delete headers["Content-Type"];

  const response = await fetch(`${API_BASE_URL}/timetable/bulk/preview`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to preview timetable file");
    throw new Error(message);
  }

  return response.json();
}

export async function saveTimetableUpload(rows) {
  const response = await fetch(`${API_BASE_URL}/timetable/bulk/save`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(rows),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to save timetable rows");
    throw new Error(message);
  }

  return response.json();
}

export function downloadTimetableTemplate() {
  const headers = [
    "Department",
    "Programmes",
    "Year",
    "Semester",
    "Course",
    "Lecturer",
    "Venue",
    "Day",
    "Time",
    "Session Type",
  ];

  const sampleRows = [
    [
      "Computer Science",
      "BIT, BCS",
      "Year 3",
      "Semester 2",
      "IS364 - Systems Security",
      "Dr. Mwanga",
      "D01",
      "Monday",
      "08:00 - 10:00",
      "Lecture",
    ],
  ];

  const csv = [headers, ...sampleRows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "coict_timetable_upload_template.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}