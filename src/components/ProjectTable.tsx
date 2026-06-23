
"use client";

import { useState, useMemo } from "react";
import type { ProjectWithUser } from "@/types";
import StatusBadge from "./StatusBadge";

type SortField = "name" | "status" | "deadline" | "assignedTo" | "budget";
type SortDirection = "asc" | "desc";

interface ProjectTableProps {
  projects: ProjectWithUser[];
  onEdit: (project: ProjectWithUser) => void;
  onDelete: (project: ProjectWithUser) => void;
}

// Intl.DateTimeFormat for consistent, locale-aware date display
function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Intl.NumberFormat for currency — rounds to whole dollars for cleaner table display
function formatBudget(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Sort indicator arrow — points up for asc, down for desc
function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: SortField;
  activeField: SortField | null;
  direction: SortDirection;
}) {
  if (field !== activeField) {
    return <span className="ml-1 text-gray-300">↕</span>;
  }
  return (
    <span className="ml-1">{direction === "asc" ? "↑" : "↓"}</span>
  );
}

export default function ProjectTable({
  projects,
  onEdit,
  onDelete,
}: ProjectTableProps) {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  // Memoized sorting — only recomputes when projects, sortField, or sortDir change
  const sortedProjects = useMemo(() => {
    if (!sortField) return projects;

    return [...projects].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "status":
          cmp = a.status.localeCompare(b.status);
          break;
        case "deadline":
          cmp = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
          break;
        case "assignedTo":
          cmp = a.assignedTo.name.localeCompare(b.assignedTo.name);
          break;
        case "budget":
          cmp = a.budget - b.budget;
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [projects, sortField, sortDir]);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  // Empty state — shown when no projects match the current search/filter
  if (projects.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <p className="text-sm text-gray-500">No projects found.</p>
      </div>
    );
  }

  const headerClass =
    "px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase cursor-pointer select-none hover:text-gray-700";

  return (
    // overflow-x-auto enables horizontal scroll on narrow viewports
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className={headerClass} onClick={() => handleSort("name")}>
              Project
              <SortIcon field="name" activeField={sortField} direction={sortDir} />
            </th>
            <th className={headerClass} onClick={() => handleSort("status")}>
              Status
              <SortIcon field="status" activeField={sortField} direction={sortDir} />
            </th>
            <th className={headerClass} onClick={() => handleSort("deadline")}>
              Deadline
              <SortIcon field="deadline" activeField={sortField} direction={sortDir} />
            </th>
            <th className={headerClass} onClick={() => handleSort("assignedTo")}>
              Assigned To
              <SortIcon field="assignedTo" activeField={sortField} direction={sortDir} />
            </th>
            <th className={headerClass} onClick={() => handleSort("budget")}>
              Budget
              <SortIcon field="budget" activeField={sortField} direction={sortDir} />
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium tracking-wider text-gray-500 uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {sortedProjects.map((project) => (
            <tr key={project.id} className="hover:bg-gray-50">
              {/* Project name + truncated description in a stacked layout */}
              <td className="px-4 py-3">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {project.name}
                  </div>
                  <div className="max-w-xs truncate text-xs text-gray-500">
                    {project.description}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={project.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {formatDate(project.deadline)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {project.assignedTo.name}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                {formatBudget(project.budget)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                <button
                  onClick={() => onEdit(project)}
                  className="mr-2 text-blue-600 hover:text-blue-800"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(project)}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
