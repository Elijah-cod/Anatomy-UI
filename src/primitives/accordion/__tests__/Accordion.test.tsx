import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Accordion } from "../Accordion";

function SingleExample() {
  return (
    <Accordion.Root>
      <Accordion.Item value="a">
        <Accordion.Header>
          <Accordion.Trigger>A</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>Panel A</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="b">
        <Accordion.Header>
          <Accordion.Trigger>B</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>Panel B</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}

function MultipleExample() {
  return (
    <Accordion.Root type="multiple">
      <Accordion.Item value="a">
        <Accordion.Header>
          <Accordion.Trigger>A</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>Panel A</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="b">
        <Accordion.Header>
          <Accordion.Trigger>B</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>Panel B</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}

describe("Accordion", () => {
  it("toggles panels in single mode (only one open)", async () => {
    const user = userEvent.setup();
    render(<SingleExample />);

    await user.click(screen.getByRole("button", { name: "A" }));
    expect(screen.getByText("Panel A")).toBeInTheDocument();
    expect(screen.queryByText("Panel B")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "B" }));
    expect(screen.getByText("Panel B")).toBeInTheDocument();
    expect(screen.queryByText("Panel A")).not.toBeInTheDocument();
  });

  it("toggles panels in multiple mode (both can be open)", async () => {
    const user = userEvent.setup();
    render(<MultipleExample />);

    await user.click(screen.getByRole("button", { name: "A" }));
    await user.click(screen.getByRole("button", { name: "B" }));
    expect(screen.getByText("Panel A")).toBeInTheDocument();
    expect(screen.getByText("Panel B")).toBeInTheDocument();
  });

  it("wires aria-expanded and aria-controls", async () => {
    const user = userEvent.setup();
    render(<SingleExample />);

    const a = screen.getByRole("button", { name: "A" });
    expect(a).toHaveAttribute("aria-expanded", "false");
    expect(a).toHaveAttribute("aria-controls");

    await user.click(a);
    expect(a).toHaveAttribute("aria-expanded", "true");

    const contentId = a.getAttribute("aria-controls")!;
    const region = document.getElementById(contentId)!;
    expect(region).toHaveAttribute("role", "region");
    expect(region).toHaveAttribute("aria-labelledby", a.getAttribute("id"));
  });

  it("supports roving focus with Arrow keys/Home/End", async () => {
    const user = userEvent.setup();
    render(<SingleExample />);

    const a = screen.getByRole("button", { name: "A" });
    const b = screen.getByRole("button", { name: "B" });

    a.focus();
    expect(a).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(b).toHaveFocus();

    await user.keyboard("{ArrowUp}");
    expect(a).toHaveFocus();

    await user.keyboard("{End}");
    expect(b).toHaveFocus();

    await user.keyboard("{Home}");
    expect(a).toHaveFocus();
  });

  it("toggles with Enter/Space", async () => {
    const user = userEvent.setup();
    render(<SingleExample />);

    const a = screen.getByRole("button", { name: "A" });
    a.focus();

    await user.keyboard("{Enter}");
    expect(screen.getByText("Panel A")).toBeInTheDocument();

    await user.keyboard(" ");
    expect(screen.queryByText("Panel A")).not.toBeInTheDocument();
  });
});

