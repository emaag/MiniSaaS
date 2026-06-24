
import { describe, it, expect } from "vitest";
import type {
  ProjectStatus,
  ProjectWithUser,
  UserSummary,
  ProjectFormData,
} from "@/types";

describe("Type definitions", () => {
  it("ProjectStatus only allows valid status values", () => {
    const validStatuses: ProjectStatus[] = ["active", "on_hold", "completed"];
    expect(validStatuses).toHaveLength(3);
    validStatuses.forEach((status) => {
      expect(["active", "on_hold", "completed"]).toContain(status);
    });
  });

  it("ProjectWithUser has all required fields", () => {
    const project: ProjectWithUser = {
      id: "test-id",
      name: "Test Project",
      description: "A test project",
      status: "active",
      deadline: "2026-07-01T00:00:00.000Z",
      budget: 50000,
      assignedToId: "user-1",
      assignedTo: { id: "user-1", name: "Test User", email: "test@test.com" },
      createdAt: "2026-06-01T00:00:00.000Z",
      updatedAt: "2026-06-01T00:00:00.000Z",
    };
    expect(project.id).toBeTruthy();
    expect(project.assignedTo.name).toBe("Test User");
    expect(project.status).toBe("active");
  });

  it("UserSummary excludes sensitive fields", () => {
    const user: UserSummary = {
      id: "user-1",
      name: "Test User",
      email: "test@test.com",
    };
    expect(user).not.toHaveProperty("password");
    expect(Object.keys(user)).toEqual(["id", "name", "email"]);
  });

  it("ProjectFormData allows string budget for form input binding", () => {
    const formWithString: ProjectFormData = {
      name: "New Project",
      description: "Description",
      status: "active",
      deadline: "2026-07-01",
      budget: "",
      assignedToId: "user-1",
    };
    expect(formWithString.budget).toBe("");

    const formWithNumber: ProjectFormData = {
      name: "New Project",
      description: "Description",
      status: "active",
      deadline: "2026-07-01",
      budget: 50000,
      assignedToId: "user-1",
    };
    expect(formWithNumber.budget).toBe(50000);
  });
});
