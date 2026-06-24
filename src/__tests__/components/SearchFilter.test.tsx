
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import SearchFilter from "@/components/SearchFilter";

describe("SearchFilter", () => {
  const defaultProps = {
    search: "",
    onSearchChange: vi.fn(),
    statusFilter: "",
    onStatusChange: vi.fn(),
    onAddClick: vi.fn(),
  };

  it("renders the search input with placeholder", () => {
    render(<SearchFilter {...defaultProps} />);
    expect(
      screen.getByPlaceholderText("Search projects...")
    ).toBeInTheDocument();
  });

  it("renders the status dropdown with all options", () => {
    render(<SearchFilter {...defaultProps} />);
    const select = screen.getByRole("combobox");
    expect(select).toBeInTheDocument();
    expect(screen.getByText("All Statuses")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("On Hold")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("renders the add project button", () => {
    render(<SearchFilter {...defaultProps} />);
    expect(screen.getByText("+ Add Project")).toBeInTheDocument();
  });

  it("calls onSearchChange when typing in the search input", () => {
    const onSearchChange = vi.fn();
    render(<SearchFilter {...defaultProps} onSearchChange={onSearchChange} />);
    const input = screen.getByPlaceholderText("Search projects...");
    fireEvent.change(input, { target: { value: "test" } });
    expect(onSearchChange).toHaveBeenCalledWith("test");
  });

  it("calls onStatusChange when selecting a status", () => {
    const onStatusChange = vi.fn();
    render(<SearchFilter {...defaultProps} onStatusChange={onStatusChange} />);
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "active" } });
    expect(onStatusChange).toHaveBeenCalledWith("active");
  });

  it("calls onAddClick when the add button is clicked", () => {
    const onAddClick = vi.fn();
    render(<SearchFilter {...defaultProps} onAddClick={onAddClick} />);
    fireEvent.click(screen.getByText("+ Add Project"));
    expect(onAddClick).toHaveBeenCalledOnce();
  });

  it("reflects the current search value", () => {
    render(<SearchFilter {...defaultProps} search="website" />);
    const input = screen.getByPlaceholderText(
      "Search projects..."
    ) as HTMLInputElement;
    expect(input.value).toBe("website");
  });

  it("reflects the current status filter value", () => {
    render(<SearchFilter {...defaultProps} statusFilter="completed" />);
    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.value).toBe("completed");
  });
});
