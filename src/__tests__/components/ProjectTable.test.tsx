
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ProjectTable from "@/components/ProjectTable";
import type { ProjectWithUser } from "@/types";

const mockProjects: ProjectWithUser[] = [
  {
    id: "1",
    name: "Website Redesign",
    description: "Redesign the company website with modern UI",
    status: "active",
    deadline: "2026-07-15T00:00:00.000Z",
    budget: 45000,
    assignedToId: "u1",
    assignedTo: { id: "u1", name: "Jane Smith", email: "jane@test.com" },
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
  },
  {
    id: "2",
    name: "Mobile App",
    description: "Build a cross-platform mobile application",
    status: "on_hold",
    deadline: "2026-12-01T00:00:00.000Z",
    budget: 80000,
    assignedToId: "u2",
    assignedTo: { id: "u2", name: "John Doe", email: "john@test.com" },
    createdAt: "2026-06-15T00:00:00.000Z",
    updatedAt: "2026-06-15T00:00:00.000Z",
  },
];

describe("ProjectTable", () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();

  it("renders empty state when no projects", () => {
    render(
      <ProjectTable projects={[]} onEdit={onEdit} onDelete={onDelete} />
    );
    expect(screen.getByText("No projects found.")).toBeInTheDocument();
  });

  it("does not render a table when empty", () => {
    const { container } = render(
      <ProjectTable projects={[]} onEdit={onEdit} onDelete={onDelete} />
    );
    expect(container.querySelector("table")).toBeNull();
  });

  it("renders all project names", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    expect(screen.getByText("Website Redesign")).toBeInTheDocument();
    expect(screen.getByText("Mobile App")).toBeInTheDocument();
  });

  it("renders assigned team member names", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("renders formatted budgets with currency symbol", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    expect(screen.getByText("$45,000")).toBeInTheDocument();
    expect(screen.getByText("$80,000")).toBeInTheDocument();
  });

  it("renders status badges", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("On Hold")).toBeInTheDocument();
  });

  it("renders formatted dates", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    expect(screen.getByText("Jul 15, 2026")).toBeInTheDocument();
    expect(screen.getByText("Dec 1, 2026")).toBeInTheDocument();
  });

  it("calls onEdit with the correct project when Edit is clicked", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    const editButtons = screen.getAllByText("Edit");
    fireEvent.click(editButtons[0]);
    expect(onEdit).toHaveBeenCalledWith(mockProjects[0]);
  });

  it("calls onDelete with the correct project when Delete is clicked", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    const deleteButtons = screen.getAllByText("Delete");
    fireEvent.click(deleteButtons[1]);
    expect(onDelete).toHaveBeenCalledWith(mockProjects[1]);
  });

  it("renders all table headers", () => {
    render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    expect(screen.getByText("Project")).toBeInTheDocument();
    expect(screen.getByText("Status")).toBeInTheDocument();
    expect(screen.getByText("Deadline")).toBeInTheDocument();
    expect(screen.getByText("Assigned To")).toBeInTheDocument();
    expect(screen.getByText("Budget")).toBeInTheDocument();
    expect(screen.getByText("Actions")).toBeInTheDocument();
  });

  it("truncates long descriptions", () => {
    const { container } = render(
      <ProjectTable
        projects={mockProjects}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
    const descriptions = container.querySelectorAll(".truncate");
    expect(descriptions.length).toBe(2);
  });
});
