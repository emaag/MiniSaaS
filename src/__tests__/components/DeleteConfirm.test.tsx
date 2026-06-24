
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import DeleteConfirm from "@/components/DeleteConfirm";

describe("DeleteConfirm", () => {
  const defaultProps = {
    isOpen: true,
    projectName: "Website Redesign",
    onClose: vi.fn(),
    onConfirm: vi.fn().mockResolvedValue(undefined),
  };

  it("renders nothing when closed", () => {
    const { container } = render(
      <DeleteConfirm {...defaultProps} isOpen={false} />
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders the dialog when open", () => {
    render(<DeleteConfirm {...defaultProps} />);
    expect(screen.getByText("Delete Project")).toBeInTheDocument();
  });

  it("displays the project name in the confirmation message", () => {
    render(<DeleteConfirm {...defaultProps} />);
    const paragraph = screen.getByText(/Are you sure you want to delete/);
    expect(paragraph.textContent).toContain("Website Redesign");
  });

  it("calls onClose when Cancel is clicked", () => {
    const onClose = vi.fn();
    render(<DeleteConfirm {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByText("Cancel"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("calls onConfirm when Delete is clicked", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<DeleteConfirm {...defaultProps} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByText("Delete"));
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledOnce();
    });
  });

  it("shows loading state while deleting", async () => {
    let resolveDelete: () => void;
    const onConfirm = vi.fn(
      () => new Promise<void>((r) => (resolveDelete = r))
    );
    render(<DeleteConfirm {...defaultProps} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByText("Delete"));

    await waitFor(() => {
      expect(screen.getByText("Deleting...")).toBeInTheDocument();
    });

    resolveDelete!();
  });

  it("has a red delete button for destructive action visibility", () => {
    render(<DeleteConfirm {...defaultProps} />);
    const deleteBtn = screen.getByText("Delete");
    expect(deleteBtn.className).toContain("bg-red-600");
  });
});
