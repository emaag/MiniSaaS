
"use client";

import { useState, useEffect, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import Navbar from "@/components/Navbar";
import StatsBar from "@/components/StatsBar";
import BudgetChart from "@/components/BudgetChart";
import SearchFilter from "@/components/SearchFilter";
import ExportCSV from "@/components/ExportCSV";
import ProjectTable from "@/components/ProjectTable";
import ProjectModal from "@/components/ProjectModal";
import DeleteConfirm from "@/components/DeleteConfirm";
import TableSkeleton from "@/components/TableSkeleton";
import Toast, { type ToastMessage } from "@/components/Toast";
import type { ProjectWithUser, ProjectFormData, UserSummary } from "@/types";

function Dashboard() {
  // Core data state
  const [projects, setProjects] = useState<ProjectWithUser[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal state — null editingProject means "create mode", non-null means "edit mode"
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectWithUser | null>(
    null
  );

  // Delete confirmation state — separate from the modal to allow independent control
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingProject, setDeletingProject] =
    useState<ProjectWithUser | null>(null);

  // Toast notification state for CRUD feedback
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // useCallback ensures fetchProjects has a stable identity unless search/statusFilter
  // changes, preventing unnecessary re-renders in the useEffect dependency chain.
  const fetchProjects = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);

    const res = await fetch(`/api/projects?${params}`);
    if (res.ok) {
      setProjects(await res.json());
    }
    setLoading(false);
  }, [search, statusFilter]);

  // Re-fetch projects whenever search or status filter changes
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Fetch users once on mount — used to populate the "Assigned To" dropdown
  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then(setUsers)
      .catch(() => {});
  }, []);

  // Open modal in create mode (no pre-filled data)
  function handleAdd() {
    setEditingProject(null);
    setModalOpen(true);
  }

  // Open modal in edit mode (pre-filled with existing project data)
  function handleEdit(project: ProjectWithUser) {
    setEditingProject(project);
    setModalOpen(true);
  }

  function handleDeleteClick(project: ProjectWithUser) {
    setDeletingProject(project);
    setDeleteOpen(true);
  }

  // Unified submit handler for both create and update.
  // The presence of editingProject determines the HTTP method and URL.
  async function handleSubmit(data: ProjectFormData) {
    const url = editingProject
      ? `/api/projects/${editingProject.id}`
      : "/api/projects";
    const method = editingProject ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error("Failed to save");

    // Refresh the table data to reflect the change
    await fetchProjects();
    setToast({
      text: editingProject
        ? "Project updated successfully"
        : "Project created successfully",
      type: "success",
    });
  }

  async function handleDelete() {
    if (!deletingProject) return;

    const res = await fetch(`/api/projects/${deletingProject.id}`, {
      method: "DELETE",
    });

    if (!res.ok) throw new Error("Failed to delete");

    await fetchProjects();
    setToast({ text: "Project deleted successfully", type: "success" });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">Projects</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track all your projects in one place.
          </p>
        </div>

        {/* Summary stats and budget chart — derived from the current project list */}
        {!loading && projects.length > 0 && (
          <div className="mb-6 grid gap-6 lg:grid-cols-[1fr_300px]">
            <StatsBar projects={projects} />
            <BudgetChart projects={projects} />
          </div>
        )}

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchFilter
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            onAddClick={handleAdd}
          />
          <ExportCSV projects={projects} />
        </div>

        {loading ? (
          <TableSkeleton />
        ) : (
          <ProjectTable
            projects={projects}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />
        )}

        {/* Modals render at the bottom but use fixed positioning to overlay the page */}
        <ProjectModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
          project={editingProject}
          users={users}
        />

        <DeleteConfirm
          isOpen={deleteOpen}
          projectName={deletingProject?.name || ""}
          onClose={() => setDeleteOpen(false)}
          onConfirm={handleDelete}
        />

        <Toast message={toast} onDismiss={() => setToast(null)} />
      </main>
    </div>
  );
}

export default function DashboardClient({
  user,
}: {
  user: { name?: string | null; email?: string | null };
}) {
  return (
    <SessionProvider>
      <Dashboard />
    </SessionProvider>
  );
}
