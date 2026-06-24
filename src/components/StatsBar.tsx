
"use client";

import type { ProjectWithUser } from "@/types";

interface StatsBarProps {
  projects: ProjectWithUser[];
}

export default function StatsBar({ projects }: StatsBarProps) {
  const total = projects.length;
  const active = projects.filter((p) => p.status === "active").length;
  const onHold = projects.filter((p) => p.status === "on_hold").length;
  const completed = projects.filter((p) => p.status === "completed").length;
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);

  const stats = [
    { label: "Total Projects", value: total, color: "text-gray-900" },
    { label: "Active", value: active, color: "text-green-600" },
    { label: "On Hold", value: onHold, color: "text-yellow-600" },
    { label: "Completed", value: completed, color: "text-blue-600" },
    {
      label: "Total Budget",
      value: new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(totalBudget),
      color: "text-gray-900",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-lg border border-gray-200 bg-white px-4 py-3"
        >
          <p className="text-xs font-medium text-gray-500">{stat.label}</p>
          <p className={`mt-1 text-lg font-semibold ${stat.color}`}>
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}
