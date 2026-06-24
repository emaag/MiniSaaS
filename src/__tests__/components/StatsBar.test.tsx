
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import StatsBar from "@/components/StatsBar";
import type { ProjectWithUser } from "@/types";

const mockProjects: ProjectWithUser[] = [
  {
    id: "1",
    name: "Project Alpha",
    description: "Test project",
    status: "active",
    deadline: "2026-07-01T00:00:00.000Z",
    budget: 25000,
    assignedToId: "u1",
    assignedTo: { id: "u1", name: "Alice", email: "alice@test.com" },
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
  },
  {
    id: "2",
    name: "Project Beta",
    description: "Another project",
    status: "active",
    deadline: "2026-08-01T00:00:00.000Z",
    budget: 50000,
    assignedToId: "u2",
    assignedTo: { id: "u2", name: "Bob", email: "bob@test.com" },
    createdAt: "2026-06-02T00:00:00.000Z",
    updatedAt: "2026-06-02T00:00:00.000Z",
  },
  {
    id: "3",
    name: "Project Gamma",
    description: "Completed project",
    status: "completed",
    deadline: "2026-05-01T00:00:00.000Z",
    budget: 15000,
    assignedToId: "u1",
    assignedTo: { id: "u1", name: "Alice", email: "alice@test.com" },
    createdAt: "2026-04-01T00:00:00.000Z",
    updatedAt: "2026-05-01T00:00:00.000Z",
  },
  {
    id: "4",
    name: "Project Delta",
    description: "On hold project",
    status: "on_hold",
    deadline: "2026-09-01T00:00:00.000Z",
    budget: 10000,
    assignedToId: "u2",
    assignedTo: { id: "u2", name: "Bob", email: "bob@test.com" },
    createdAt: "2026-06-10T00:00:00.000Z",
    updatedAt: "2026-06-10T00:00:00.000Z",
  },
];

describe("StatsBar", () => {
  it("displays the correct total project count", () => {
    render(<StatsBar projects={mockProjects} />);
    const totalCard = screen.getByText("Total Projects");
    expect(totalCard.nextElementSibling?.textContent).toBe("4");
  });

  it("displays the correct active project count", () => {
    render(<StatsBar projects={mockProjects} />);
    const activeCard = screen.getByText("Active");
    expect(activeCard.nextElementSibling?.textContent).toBe("2");
  });

  it("displays the correct on hold count", () => {
    render(<StatsBar projects={mockProjects} />);
    const onHoldCard = screen.getByText("On Hold");
    expect(onHoldCard.nextElementSibling?.textContent).toBe("1");
  });

  it("displays the correct completed count", () => {
    render(<StatsBar projects={mockProjects} />);
    const completedCard = screen.getByText("Completed");
    expect(completedCard.nextElementSibling?.textContent).toBe("1");
  });

  it("displays formatted total budget", () => {
    render(<StatsBar projects={mockProjects} />);
    const budgetCard = screen.getByText("Total Budget");
    expect(budgetCard.nextElementSibling?.textContent).toBe("$100,000");
  });

  it("renders five stat cards", () => {
    const { container } = render(<StatsBar projects={mockProjects} />);
    const cards = container.querySelectorAll(".rounded-lg.border");
    expect(cards.length).toBe(5);
  });

  it("handles empty projects array", () => {
    render(<StatsBar projects={[]} />);
    const totalCard = screen.getByText("Total Projects");
    expect(totalCard.nextElementSibling?.textContent).toBe("0");
    const budgetCard = screen.getByText("Total Budget");
    expect(budgetCard.nextElementSibling?.textContent).toBe("$0");
  });
});
