export const departments = [
  "Computer Science and Engineering",
  "Electronic and Telecommunication Engineering",
];

export const programmesByDepartment = {
  "Computer Science and Engineering": [
    "BSc Computer Science",
    "BSc Computer Engineering and IT",
    "BSc Business Information Technology",
  ],

  "Electronic and Telecommunication Engineering": [
    "BSc Electronic Engineering",
    "BSc Electronic Science and Communication",
    "BSc Telecommunication Engineering",
  ],
};

export function normalizeDepartment(department) {
  if (!department) return "Computer Science and Engineering";

  if (
    department === "Computer Science" ||
    department === "CSE" ||
    department === "Computer Science Engineering"
  ) {
    return "Computer Science and Engineering";
  }

  if (
    department === "ETE" ||
    department === "Electronics and Telecommunication Engineering"
  ) {
    return "Electronic and Telecommunication Engineering";
  }

  return department;
}

export function getProgrammesForDepartment(department) {
  return programmesByDepartment[normalizeDepartment(department)] || [];
}

export function toCommaString(items) {
  return Array.isArray(items) ? items.join(",") : "";
}