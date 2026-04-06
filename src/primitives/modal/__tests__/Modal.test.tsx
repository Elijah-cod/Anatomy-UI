import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "../Modal";

function Example({
  closeOnOutsideClick = true,
  closeOnEscape = true
}: {
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
}) {
  return (
    <Modal.Root closeOnOutsideClick={closeOnOutsideClick} closeOnEscape={closeOnEscape}>
      <Modal.Trigger>Open</Modal.Trigger>
      <Modal.Portal>
        <Modal.Overlay data-testid="overlay">
          <Modal.Content>
            <Modal.Title>Title</Modal.Title>
            <Modal.Description>Description</Modal.Description>
            <button>First</button>
            <button>Last</button>
            <Modal.Close>Close</Modal.Close>
          </Modal.Content>
        </Modal.Overlay>
      </Modal.Portal>
    </Modal.Root>
  );
}

describe("Modal", () => {
  it("opens and sets correct dialog semantics", async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole("button", { name: "Open" }));

    const dialog = screen.getByRole("dialog", { name: "Title" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-describedby");
  });

  it("closes on Escape by default", async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not close on Escape when disabled", async () => {
    const user = userEvent.setup();
    render(<Example closeOnEscape={false} />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes on outside click (overlay click) by default", async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(screen.getByTestId("overlay"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not close on outside click when disabled", async () => {
    const user = userEvent.setup();
    render(<Example closeOnOutsideClick={false} />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(screen.getByTestId("overlay"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("traps focus within the dialog on Tab/Shift+Tab", async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole("button", { name: "Open" }));

    const first = screen.getByRole("button", { name: "First" });
    const last = screen.getByRole("button", { name: "Last" });
    const close = screen.getByRole("button", { name: "Close" });

    // initial focus should land on first focusable
    expect(first).toHaveFocus();

    await user.tab(); // -> Last
    expect(last).toHaveFocus();

    await user.tab(); // -> Close
    expect(close).toHaveFocus();

    await user.tab(); // wrap -> First
    expect(first).toHaveFocus();

    await user.tab({ shift: true }); // wrap backwards -> Close
    expect(close).toHaveFocus();
  });

  it("restores focus to the trigger when closed", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Example />
        <button>Other</button>
      </div>
    );

    const trigger = screen.getByRole("button", { name: "Open" });
    trigger.focus();
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
  });
});

