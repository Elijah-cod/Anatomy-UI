import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Tooltip } from "../Tooltip";

function Example(props: Partial<React.ComponentProps<typeof Tooltip.Root>> = {}) {
  return (
    <Tooltip.Root openDelayMs={300} closeDelayMs={200} {...props}>
      <Tooltip.Trigger>Trigger</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content>Tip</Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Tooltip", () => {
  it("opens after openDelay on hover and closes after closeDelay on leave", async () => {
    vi.useFakeTimers();
    render(<Example />);

    const trigger = screen.getByText("Trigger");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.pointerEnter(trigger);
    await act(async () => {
      vi.advanceTimersByTime(299);
    });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole("tooltip")).toHaveTextContent("Tip");

    fireEvent.pointerLeave(trigger);
    await act(async () => {
      vi.advanceTimersByTime(199);
    });
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("opens immediately on focus and closes after delay on blur", async () => {
    vi.useFakeTimers();
    render(<Example />);

    const trigger = screen.getByText("Trigger");
    fireEvent.focus(trigger);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();

    fireEvent.blur(trigger);
    await act(async () => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("sets aria-describedby while open", async () => {
    vi.useFakeTimers();
    render(<Example />);

    const trigger = screen.getByText("Trigger");
    fireEvent.pointerEnter(trigger);
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    const tooltip = screen.getByRole("tooltip");
    expect(trigger).toHaveAttribute("aria-describedby", tooltip.getAttribute("id"));
  });

  it("positions content using getBoundingClientRect and flips to avoid overflow", async () => {
    vi.useFakeTimers();

    render(<Example placement="top" collisionPadding={8} offset={8} />);
    const trigger = screen.getByText("Trigger");

    // Force a situation where "top" would overflow.
    (trigger as any).getBoundingClientRect = () =>
      ({
        left: 100,
        top: 5,
        right: 140,
        bottom: 25,
        width: 40,
        height: 20
      }) as DOMRect;

    fireEvent.pointerEnter(trigger);
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    const tip = screen.getByRole("tooltip");
    (tip as any).getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 120,
        bottom: 40,
        width: 120,
        height: 40
      }) as DOMRect;

    // Trigger a layout pass.
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
    });

    // After flip/clamp, the tooltip should be on-screen (top >= padding).
    const top = parseFloat((tip as HTMLElement).style.top || "NaN");
    const left = parseFloat((tip as HTMLElement).style.left || "NaN");
    expect(Number.isFinite(top)).toBe(true);
    expect(Number.isFinite(left)).toBe(true);
    expect(top).toBeGreaterThanOrEqual(8);
  });
});

