
import { render, screen, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import Toast from "@/components/Toast";

describe("Toast", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders nothing when message is null", () => {
    const { container } = render(
      <Toast message={null} onDismiss={vi.fn()} />
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders success message with green styling", () => {
    render(
      <Toast
        message={{ text: "Project created", type: "success" }}
        onDismiss={vi.fn()}
      />
    );
    const toast = screen.getByText("Project created");
    expect(toast).toBeInTheDocument();
    expect(toast.className).toContain("bg-green-600");
  });

  it("renders error message with red styling", () => {
    render(
      <Toast
        message={{ text: "Something went wrong", type: "error" }}
        onDismiss={vi.fn()}
      />
    );
    const toast = screen.getByText("Something went wrong");
    expect(toast).toBeInTheDocument();
    expect(toast.className).toContain("bg-red-600");
  });

  it("auto-dismisses after 3 seconds", () => {
    const onDismiss = vi.fn();
    render(
      <Toast
        message={{ text: "Dismissed soon", type: "success" }}
        onDismiss={onDismiss}
      />
    );

    expect(onDismiss).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("does not dismiss before 3 seconds", () => {
    const onDismiss = vi.fn();
    render(
      <Toast
        message={{ text: "Still here", type: "success" }}
        onDismiss={onDismiss}
      />
    );

    act(() => {
      vi.advanceTimersByTime(2999);
    });

    expect(onDismiss).not.toHaveBeenCalled();
  });
});
