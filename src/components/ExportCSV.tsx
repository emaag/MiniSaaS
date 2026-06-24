
"use client";

import type { ProjectWithUser } from "@/types";

interface ExportCSVProps {
  projects: ProjectWithUser[];
}

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default function ExportCSV({ projects }: ExportCSVProps) {
  function handleExport() {
    const headers = [
      "Name",
      "Description",
      "Status",
      "Deadline",
      "Assigned To",
      "Budget",
      "Created",
    ];

    const rows = projects.map((p) => [
      escapeCSV(p.name),
      escapeCSV(p.description),
      p.status,
      new Date(p.deadline).toLocaleDateString("en-US"),
      escapeCSV(p.assignedTo.name),
      p.budget.toString(),
      new Date(p.createdAt).toLocaleDateString("en-US"),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `projects-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (projects.length === 0) return null;

  return (
    <button
      onClick={handleExport}
      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
    >
      Export CSV
    </button>
  );
}
