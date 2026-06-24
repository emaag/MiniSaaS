
"use client";

import type { ProjectWithUser } from "@/types";

interface BudgetChartProps {
  projects: ProjectWithUser[];
}

const statusConfig = {
  active: { label: "Active", color: "bg-green-500" },
  on_hold: { label: "On Hold", color: "bg-yellow-500" },
  completed: { label: "Completed", color: "bg-blue-500" },
};

function formatBudget(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function BudgetChart({ projects }: BudgetChartProps) {
  if (projects.length === 0) return null;

  const byStatus = Object.entries(statusConfig).map(([status, config]) => {
    const total = projects
      .filter((p) => p.status === status)
      .reduce((sum, p) => sum + p.budget, 0);
    return { status, ...config, total };
  });

  const maxBudget = Math.max(...byStatus.map((s) => s.total), 1);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Budget by Status
      </h3>
      <div className="space-y-3">
        {byStatus.map((item) => (
          <div key={item.status}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-gray-600">{item.label}</span>
              <span className="font-medium text-gray-900">
                {formatBudget(item.total)}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-gray-100">
              <div
                className={`h-2 rounded-full ${item.color} transition-all duration-500`}
                style={{
                  width: `${(item.total / maxBudget) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
