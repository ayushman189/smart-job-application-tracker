const escapeCsv = (value) => {
  if (value === null || value === undefined) return "";
  const text = String(value).replace(/"/g, '""');
  return /[",\n]/.test(text) ? `"${text}"` : text;
};

export const applicationsToCsv = (applications) => {
  const headers = [
    "Company Name",
    "Job Role",
    "Location",
    "Salary / Stipend",
    "Job Type",
    "Source",
    "Application Date",
    "Deadline",
    "Interview Date",
    "Status",
    "Favorite",
    "Notes"
  ];

  const rows = applications.map((application) => [
    application.companyName,
    application.jobRole,
    application.location,
    application.salary,
    application.jobType,
    application.source,
    application.applicationDate?.toISOString().slice(0, 10),
    application.deadline?.toISOString().slice(0, 10),
    application.interviewDate?.toISOString().slice(0, 10),
    application.status,
    application.favorite ? "Yes" : "No",
    application.notes
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
};
