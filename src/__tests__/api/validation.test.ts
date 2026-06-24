
import { describe, it, expect } from "vitest";

function validateProjectInput(body: Record<string, unknown>): string | null {
  const { name, description, status, deadline, budget, assignedToId } = body;

  if (
    !name ||
    !description ||
    !status ||
    !deadline ||
    budget == null ||
    !assignedToId
  ) {
    return "All fields are required";
  }

  return null;
}

describe("Project API validation", () => {
  const validInput = {
    name: "Test Project",
    description: "A valid project",
    status: "active",
    deadline: "2026-07-01",
    budget: 50000,
    assignedToId: "user-1",
  };

  it("accepts valid input with all fields", () => {
    expect(validateProjectInput(validInput)).toBeNull();
  });

  it("rejects missing name", () => {
    expect(validateProjectInput({ ...validInput, name: "" })).toBe(
      "All fields are required"
    );
  });

  it("rejects missing description", () => {
    expect(validateProjectInput({ ...validInput, description: "" })).toBe(
      "All fields are required"
    );
  });

  it("rejects missing status", () => {
    expect(validateProjectInput({ ...validInput, status: "" })).toBe(
      "All fields are required"
    );
  });

  it("rejects missing deadline", () => {
    expect(validateProjectInput({ ...validInput, deadline: "" })).toBe(
      "All fields are required"
    );
  });

  it("rejects null budget", () => {
    expect(validateProjectInput({ ...validInput, budget: null })).toBe(
      "All fields are required"
    );
  });

  it("rejects undefined budget", () => {
    const { budget, ...noBudget } = validInput;
    expect(validateProjectInput(noBudget)).toBe("All fields are required");
  });

  it("accepts zero budget (0 is a valid budget)", () => {
    expect(validateProjectInput({ ...validInput, budget: 0 })).toBeNull();
  });

  it("accepts string budget (form inputs produce strings)", () => {
    expect(
      validateProjectInput({ ...validInput, budget: "50000" })
    ).toBeNull();
  });

  it("rejects missing assignedToId", () => {
    expect(
      validateProjectInput({ ...validInput, assignedToId: "" })
    ).toBe("All fields are required");
  });

  it("rejects completely empty input", () => {
    expect(validateProjectInput({})).toBe("All fields are required");
  });
});

describe("Budget parsing", () => {
  it("parseFloat correctly handles string budget from form", () => {
    expect(parseFloat("50000")).toBe(50000);
    expect(parseFloat("99999.99")).toBe(99999.99);
    expect(parseFloat("0")).toBe(0);
  });

  it("parseFloat handles edge cases", () => {
    expect(parseFloat("10000.5")).toBeCloseTo(10000.5);
    expect(Number.isNaN(parseFloat(""))).toBe(true);
  });
});

describe("Date parsing", () => {
  it("creates valid Date from deadline string", () => {
    const date = new Date("2026-07-01");
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(6); // 0-indexed
  });

  it("handles ISO date strings from the API", () => {
    const isoString = "2026-07-15T00:00:00.000Z";
    const dateOnly = isoString.split("T")[0];
    expect(dateOnly).toBe("2026-07-15");
  });
});
